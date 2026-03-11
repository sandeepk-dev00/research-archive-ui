# research-archive-ui

A React frontend for searching and browsing research documents — the companion UI to [cds-search-api](https://github.com/YOUR_USERNAME/cds-search-api), inspired by the CERN Document Server (CDS).

## Features

- Full-text search with **Elasticsearch-powered** relevance ranking and highlighted snippets
- Filter by **document type** (article, thesis, report, dataset) and **publication year**
- Pagination across large result sets
- Clean, accessible interface styled around the CDS design language
- **Jest + React Testing Library** test suite

## Tech Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Frontend | React 18, functional components, Hooks  |
| Styling  | CSS3, responsive layout                 |
| Testing  | Jest, React Testing Library             |
| Build    | Create React App                        |

## Quick Start

```bash
git clone https://github.com/YOUR_USERNAME/research-archive-ui.git
cd research-archive-ui
npm install
REACT_APP_API_URL=http://localhost:5000 npm start
```

Make sure [cds-search-api](https://github.com/YOUR_USERNAME/cds-search-api) is running locally first.

## Running Tests

```bash
npm test
```

## Project Structure

```
src/
├── App.jsx        # Main application component
├── App.css        # Component styles
├── App.test.jsx   # Unit and integration tests
└── index.js       # Entry point
```

## Relation to InvenioRDM

This project is a learning implementation of the front-end patterns used in [React-Invenio-Forms](https://github.com/inveniosoftware/react-invenio-forms) and the InvenioRDM React deposit/search UI — demonstrating React component composition, API integration, and accessible UI design for research repository use cases.

## License

MIT
