import zipfile
import xml.etree.ElementTree as ET

try:
    with zipfile.ZipFile('temp_sheet.xlsx', 'r') as z:
        # Get shared strings
        shared_strings = []
        if 'xl/sharedStrings.xml' in z.namelist():
            with z.open('xl/sharedStrings.xml') as f:
                tree = ET.parse(f)
                root = tree.getroot()
                # namespace usually is {http://schemas.openxmlformats.org/spreadsheetml/2006/main}
                ns = {'main': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
                for si in root.findall('main:si', ns):
                    t = si.find('main:t', ns)
                    if t is not None:
                        shared_strings.append(t.text)

        # Get sheet 1
        with z.open('xl/worksheets/sheet1.xml') as f:
            tree = ET.parse(f)
            root = tree.getroot()
            ns = {'main': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
            
            # get the first row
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
            print("COLUMNS:")
            for col in columns:
                print(col)
except Exception as e:
    print(f"Error: {e}")
