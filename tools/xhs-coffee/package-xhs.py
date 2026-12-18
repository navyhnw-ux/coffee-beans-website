"""Create an offline V06 archive containing only the four runtime assets."""
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parent
source = root / 'release-xhs'
files = ['index.html', 'app.js', 'style.css', 'icon.svg']
content = {}
for name in files:
    path = source / name
    if path.is_symlink() or not path.is_file() or not path.stat().st_size:
        raise ValueError(f'Missing or invalid file: {name}')
    content[name] = path.read_bytes()
if '<span class="edition">06</span>' not in content['index.html'].decode():
    raise ValueError('Rebuild V06 before packaging')

target = root / 'coffee-tool-xhs-candidate.zip'
with ZipFile(target, 'w') as archive:
    for name in files:
        info = ZipInfo(name)
        info.external_attr = 0o100644 << 16
        archive.writestr(info, content[name], compress_type=ZIP_DEFLATED)
with ZipFile(target) as archive:
    if archive.namelist() != files or archive.testzip() is not None:
        raise ValueError('Invalid archive')
    for name in files:
        if archive.read(name) != content[name]:
            raise ValueError(f'Archive mismatch: {name}')
print(target.name, target.stat().st_size, sha256(target.read_bytes()).hexdigest())
