# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `v1.x`  | Yes       |

## Built-in Security Controls

- **Role-Based Access Control** across Citizen, Contractor, Municipal Inspector, and Administrator API endpoints.
- **Tamper-Evident Evidence Integrity** with server-side cryptographic verification seals and audit logging.
- **Upload Defense & Rate Limiting** via Helmet headers, strict MIME/file validation, and Express rate limiters.
- **Zero-Secret Commits**: `.env` files, private keys, and user uploads are excluded via `.gitignore`.

## Reporting a Vulnerability

If you discover a security vulnerability, please **do not** open a public issue. Instead, report it privately via GitHub Security Advisories on `SKARUN2007/MakkalSaantru` with reproduction steps so we can patch it promptly.
