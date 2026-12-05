# Food and Nutrients

> A web app using FoodData Central API to display nutritional values of any food you can think of and provides verified information about it. It is a simple, easy-to-use app that shows information about five fundamental nutrients, such as energy, carbohydrate (of which sugars), protein, fat, and fiber.

## Table of Contents

-   [Demo](#demo)
-   [Site](#Site)
-   [Technologies Used](#technologies-used)
-   [Features](#features)
-   [Setup](#setup)
-   [Usage](#usage)
-   [Project Status](#project-status)
-   [Room for Improvement](#room-for-improvement)
-   [Acknowledgements](#acknowledgements)
-   [Contact](#contact)

## Demo

> Working live demo is [_here_](https://fan-reactjs.vercel.app/).

## Site

### Landing page

![Landing page](./public/images/landingPage.png)

### Filled input with results

![Filled query](./public/images/results.png)

### Details

![Details](./public/images/details.png)

## Technologies Used

-   React - version 19
-   TypeScript - version 6
-   Vite - version 8
-   TailwindCSS - version 4
-   Redux Toolkit - version 2
-   React Router - version 8
-   Motion - version 15
-   Vitest - version 5, with Testing Library and axe-core

## Features

-   Get helpful information about your favorite food in a few seconds
-   Receive ten foods that best match your query, with basic foods ("Milk, whole", "Rice, cooked") ahead of dishes that only mention them
-   Every query is cached, locally
-   Results show calories, protein, carbs and fat at a glance
-   Amounts in grams or in household portions from FoodData Central ("1 banana", "1 cup")
-   Every food has its own link (`/food/<id>`) that can be shared or bookmarked
-   A calculator sums up the foods you add, with editable amounts, undo, and the share of energy from protein, carbs and fat

## Setup

To run this project, install it locally using npm:

```
$ git clone https://github.com/fczajka/fan-reactjs.git
$ cd fan-reactjs
$ npm install
```

The app gets its data from the [FoodData Central API](https://fdc.nal.usda.gov/api-guide). [Get a free API key](https://fdc.nal.usda.gov/api-key-signup) and put it in a `.env.local` file in the project root:

```
FDC_API_KEY=your-key
```

The key is only used by the API proxy in `api/` (`/api/search` and `/api/food`), so it never reaches the browser.

## Usage

Once you complete the setup, run `npm run dev` to start the application (Node.js 22.22 or newer is required). You will then be able to access it at localhost:5173. After doing so, you are good to go. `npm run build` followed by `npm run preview` serves the production build, including the API proxy.

Other scripts:

-   `npm test` runs the tests once (`npm run test:watch` keeps them running, `npm run coverage` adds a coverage report)
-   `npm run typecheck`, `npm run lint` and `npm run format:check` run the static checks

GitHub Actions (`.github/workflows/ci.yml`) runs all of these, and the build, on every push to `main` and every pull request.

## Deployment

The app is set up for [Vercel](https://vercel.com): import the GitHub repository there, add `FDC_API_KEY` under Project Settings, Environment Variables, and deploy. `vercel.json` sends every non-API route to the single-page app, and the files in `api/` run as Vercel Functions whose responses are cached on Vercel's CDN.

## Project Status

Completed.

## Room for improvement

-   Server-side rendering

## Acknowledgements

This project was inspired by http://www.ilewazy.pl/

## Contact

Created by [@fczajka](mailto:franekczajkaa@gmail.com) - feel free to contact me!
