import bz2
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "import-jaya-wikidata.py"
spec = importlib.util.spec_from_file_location("importer", SCRIPT)
importer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(importer)

def entity(qid):
    return {"type":"item","id":qid,"labels":{"fr":{"value":"Exemple"}, "en":{"value":"Example"}},
      "descriptions":{"fr":{"value":"Description synthétique pour test"}, "en":{"value":"Synthetic fixture"}}}

class TestImport(unittest.TestCase):
    def test_select_languages_and_reject_bad_id(self):
        self.assertEqual(len(list(importer.rows_for(entity("Q123"),("fr","en"),"2027-01-02"))),2)
        self.assertEqual(list(importer.rows_for(entity("P123"),("fr",),"2027-01-02")),[])

    def test_resume_and_limit(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d)/"test.json.bz2"
            with bz2.open(p,"wt") as f:
                f.write("[\n"+",\n".join(json.dumps(entity("Q"+str(i))) for i in range(1,5))+"\n]\n")
            def run(args):
                r=subprocess.run([sys.executable,str(SCRIPT),str(p),"--snapshot-date","2027-01-02","--languages","fr,en",*args],capture_output=True,text=True,check=True)
                return json.loads(r.stdout.splitlines()[-1])
            first=run(["--limit","3","--batch-size","2"])
            self.assertEqual(first["mode"],"dry-run")
            self.assertEqual(first["rows_attempted"],2)
            self.assertEqual(first["resume_after_line"],2)
            second=run(["--limit","4","--start-after-line",str(first["resume_after_line"])])
            self.assertEqual(second["rows_attempted"],4)
            self.assertEqual(second["resume_after_line"],4)
    def test_max_scan(self):
        with tempfile.TemporaryDirectory() as d:
            p=Path(d)/"data.json"
            p.write_text("[\n"+json.dumps(entity("Q1"))+",\n"+json.dumps(entity("Q2"))+"\n]\n")
            r=subprocess.run([sys.executable,str(SCRIPT),str(p),"--snapshot-date","2027-01-02","--max-lines","2"],capture_output=True,text=True,check=True)
            self.assertEqual(json.loads(r.stdout.splitlines()[-1])["rows_attempted"],1)
if __name__=="__main__": unittest.main()
