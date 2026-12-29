# SlotCheck
Open index.html in Chrome or run python3 -m http.server 8000 --bind 127.0.0.1 from this directory and visit http://127.0.0.1:8000. Use the same browser and origin for saved data. No account required.

Load example on an empty day. Physics lab starts at 10:05 after a class ending at 10:00 with a 12-minute walk. Expect a suggested 10:12 start. Edit the walk to 5 minutes to resolve the conflict.

Enter walks manually for each incoming trip. Recheck after reordering or removing classes. The planner preserves durations and pushes later classes forward in start order. It assumes flexible times, supports one day and does not update external calendars.

Run node --test with Node 24. No packages required.

## Weekly view
Select Mon through Sun to edit one day. The legacy single-day schedule appears on Monday. Orange bars indicate the proportion of delayed classes. Import replaces the entire week after confirmation. Use sample.csv to try six classes and two delays. Use UTF-8, exact header day,title,place,start,end,walk and one record per line. Days use Mon to Sun, times use HH:MM, walks use whole minutes. Quote fields containing commas. Limit 500 records and 250 KB.

## Evidence
Install Python reportlab and run python3 pack.py after committing. Review the local PDF before sharing. The generator includes only evidence.md, Git subjects and the Node test summary. Update manually with verified session records.
