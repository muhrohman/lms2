import pandas as pd
import sys

try:
    xl = pd.ExcelFile('latest.xlsx')
    for sheet_name in xl.sheet_names:
        df = pd.read_excel('latest.xlsx', sheet_name=sheet_name, nrows=1)
        print(f"--- Sheet: {sheet_name} ---")
        print(", ".join(list(df.columns)))
except Exception as e:
    print("Error:", e)
