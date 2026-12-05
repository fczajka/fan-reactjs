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

> The previous live demo (foodandnutrients.info) is offline. The app is being redeployed on Vercel.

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

## Features

-   Get helpful information about your favorite food in a few seconds
-   Receive ten foods that best match your query
-   Every query is cached, locally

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

The key is only used by the `/api/search` proxy (`api/search.ts`), so it never reaches the browser.

## Usage

Once you complete the setup, run `npm run dev` to start the application (Node.js 22.22 or newer is required). You will then be able to access it at localhost:5173. After doing so, you are good to go. `npm run build` followed by `npm run preview` serves the production build, including the API proxy.

## Deployment

The app is set up for [Vercel](https://vercel.com): import the GitHub repository there, add `FDC_API_KEY` under Project Settings, Environment Variables, and deploy. `vercel.json` sends every non-API route to the single-page app, and `api/search.ts` runs as a Vercel Function whose responses are cached on Vercel's CDN.

## Project Status

Completed.

## Room for improvement

-   Use toastify
-   Add code splitting and SSR
-   Refactor code

## Acknowledgements

This project was inspired by http://www.ilewazy.pl/

## Contact

Created by [@fczajka](mailto:franekczajkaa@gmail.com) - feel free to contact me!
