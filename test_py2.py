import zipfile
import xml.etree.ElementTree as ET
import re

try:
    with zipfile.ZipFile('temp_sheet.xlsx', 'r') as z:
        # Get shared strings
        shared_strings = []
        if 'xl/sharedStrings.xml' in z.namelist():
            with z.open('xl/sharedStrings.xml') as f:
                tree = ET.parse(f)
                root = tree.getroot()
                ns = {'main': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
                for si in root.findall('main:si', ns):
                    t_nodes = si.findall('.//main:t', ns)
                    text = "".join([t.text for t in t_nodes if t.text])
                    shared_strings.append(text)

        # Get all sheets
        sheet_files = [n for n in z.namelist() if re.match(r'xl/worksheets/sheet\d+\.xml', n)]
        
        for sheet_file in sorted(sheet_files):
            print(f"--- {sheet_file} ---")
            with z.open(sheet_file) as f:
                tree = ET.parse(f)
                root = tree.getroot()
                ns = {'main': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
                
                sheetData = root.find('main:sheetData', ns)
                first_row = sheetData.find('main:row', ns)
                
                columns = []
                if first_row is not None:
                    for c in first_row.findall('main:c', ns):
                        v = c.find('main:v', ns)
                        if v is not None:
                            t = c.get('t')
                            if t == 's':
                                idx = int(v.text)
                                columns.append(shared_strings[idx])
                            else:
                                columns.append(v.text)
                for col in columns:
                    print(col)
except Exception as e:
    print(f"Error: {e}")
