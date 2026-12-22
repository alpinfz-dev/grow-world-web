# Imported item metadata

Place the generated file `grow-world-item-database.json.gz` in this folder.

The browser loader reads `./data/grow-world-item-database.json.gz`, decompresses it with the browser gzip API, and exposes the 16,088 source records in the reference-only Item Database catalog.

This metadata is kept separate from gameplay `ITEMS` so existing world tiles, inventory IDs, and saved games remain unchanged. Texture filenames and coordinates are retained only as metadata references; no Growtopia texture assets are copied or loaded.
