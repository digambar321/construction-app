# MediStore AI

Offline-first medical store Android app built with React Native + TypeScript and SQLite.

## Architecture

- React Native + Expo TypeScript app shell
- SQLite local database for medicines, customers, billing and reports
- Repository interfaces for future API-based replacement
- Billing service for transaction-safe totals and GST logic
- SMS and WhatsApp message templates
- Offline-first sample data with sync-ready queue table schema

## Main modules represented in the MVP

- Dashboard
- Medicine catalogue
- Customer register
- Billing workspace
- Reports overview
- Offline-first setup and future sync guidance

## Run locally

```bash
npm install
npm start
```

Then run the Android app in Expo or open an Android simulator.

## Validation

```bash
npm run typecheck
npm test
```
