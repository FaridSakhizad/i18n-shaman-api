# Import and Export

This document captures the alpha import/export behavior.

## Supported Formats

Alpha supports only the formats that already exist in the product:

- JSON locale files import.
- JSON component files import.
- JSON zip export.
- Android XML zip export.
- Apple `.strings` zip export.

No new formats are part of alpha scope.

## Export

- Export requires an active project owned by the current user.
- Export reads translation keys from the `Key` collection.
- Export reads values from the `KeyValue` collection.
- Values for languages removed from the project are not exported.
- Unsupported export formats return a bad request error.

## JSON Locale Import

- The request must include matching `files` and `metaData` entries.
- Each metadata item must map a file name to a supported language code.
- Invalid metadata, unsupported language codes, missing file metadata, and invalid JSON fail before new keys/values are created.
- Imported languages are added to the project when missing.

## JSON Component Import

- The request must include matching `files` and `metaData` entries.
- Each metadata item must include component name, language code, and language id.
- Unsupported language ids and invalid JSON fail before new keys/values are created.
- Imported languages are added to the project when missing.

## Frontend

- Import errors stay inside the modal and are shown through system notifications.
- Deleted files are removed from the pending upload payload.
- Import is disabled until at least one file with a selected language is ready.
