"""worker.js dosyasını src/ içindeki parçalardan üretir: python3 build.py"""
import json, base64, pathlib
S = pathlib.Path(__file__).parent / "src"
j = lambda o: json.dumps(o, ensure_ascii=False).replace("<", "\\u003c")
page = (S / "sayfa.html").read_text()
page = (page.replace("__DATA__", j(json.loads((S / "haftalar-01-06.json").read_text())))
            .replace("__EXTRA__", j(json.loads((S / "ek-sohbet-dokumu.json").read_text())))
            .replace("__CERT__", "data:image/jpeg;base64," + base64.b64encode((S / "sertifika.jpg").read_bytes()).decode())
            .replace("__SND__", base64.b64encode((S / "sayfa-sesi.mp3").read_bytes()).decode()))
tpl = (S / "worker.sablon.js").read_text()
seed = json.loads((S / "ilk-kayit.json").read_text())
out = tpl.replace("__SEED__", json.dumps(seed, ensure_ascii=False), 1).replace("__PAGE__", json.dumps(page, ensure_ascii=False), 1)
(S.parent / "worker.js").write_text(out)
print("worker.js:", len(out), "karakter")
