# CSV Check

Convert a delimited text export to a comma-separated UTF-8 file. The script checks CSV quoting and flags records whose field count differs from the header. Values stay as text, including leading zeros.

## Try the sample

With Python 3 installed, run this command in the project directory.

```sh
python csv_check.py sample.csv normalized.csv --delimiter ";"
```

The sample contains two fictional inventory records. Open the output in a text editor to see the identifier `00017`, the comma in `Notebook, dotted`, the semicolon in `Pen; blue` and the umlaut in `Köln`. When importing the result into a spreadsheet, set the identifier column to text to preserve its leading zeros.

For a Windows-1252 source, add `--encoding cp1252`. Select a new output filename for each run. A decoding or structural error stops the conversion so the source can be reviewed.
