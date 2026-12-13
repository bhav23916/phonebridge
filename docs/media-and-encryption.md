# Media storage and encryption

Recordings and snapshots are the most sensitive data in PhoneBridge, so they get the most care.

## Storage: Cloudflare R2

- Files go into a **private** R2 bucket. Nothing in it is public.
- R2 speaks the same API as Amazon S3, so the server uses the standard **AWS S3 SDK** to talk to it.
- **The bytes don't go through my server.** When the phone wants to upload, the server checks the device's access and the file size, then hands out a **short-lived presigned URL** that only allows uploading that one file. The phone uploads straight to R2.
- After the upload, the server checks the file's size and type before telling the dashboard it's saved.
- Playback uses another short-lived signed URL. Temporary file transfers are deleted once the parent has downloaded them.

## Encryption: AES-GCM with a key the server never sees

- Media is encrypted with a random **media key** using **AES-GCM**. GCM both encrypts the data and detects if anyone has tampered with it.
- That media key is itself locked ("wrapped") in the parent's browser using an **unlock code only the parent knows**. The wrapping key is derived from the unlock code with PBKDF2-SHA256 and a high iteration count.
- **The unlock code is never sent to the server.** The server only stores the locked version of the key, so even with full database access it can't read the media.

## Secrets

R2 credentials live only in the server's environment variables on Render. They are never in the app, the browser, Git or logs.
