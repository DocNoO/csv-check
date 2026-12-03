"""Convert a delimited export to UTF-8 CSV and report rows needing review."""

import argparse
import csv
import sys
from pathlib import Path
from tempfile import TemporaryDirectory


def convert(source, output, encoding, delimiter):
    with source.open(encoding=encoding, newline="") as src:
        reader = csv.reader(src, delimiter=delimiter, strict=True)
        header = next(reader, None)
        if not header:
            raise ValueError("Missing header")
        # Stage the result so malformed input cannot produce a partial export.
        with TemporaryDirectory(dir=output.parent) as temp:
            staged = Path(temp) / "normalized.csv"
            with staged.open("w", encoding="utf-8", newline="") as dst:
                writer = csv.writer(dst)
                writer.writerow(header)
                count = 0
                for row in reader:
                    if len(row) != len(header):
                        raise ValueError(
                            f"Record ending on line {reader.line_num}: "
                            f"expected {len(header)} fields, found {len(row)}"
                        )
                    writer.writerow(row)
                    count += 1
            # Exclusive creation also protects the original if both paths match.
            with output.open("xb") as dst, staged.open("rb") as src_bytes:
                import shutil
                shutil.copyfileobj(src_bytes, dst)
    return count


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--encoding", default="utf-8-sig")
    parser.add_argument("--delimiter", default=",")
    args = parser.parse_args()
    if len(args.delimiter) != 1:
        parser.error("--delimiter requires a single character")
    try:
        count = convert(args.source, args.output, args.encoding, args.delimiter)
    except (OSError, ValueError, LookupError, csv.Error) as error:
        sys.exit(str(error))
    print(f"Converted {count} data records.")
