# K-pop Product Management System

Full-stack web application for managing K-pop merchandise inventory
through an admin interface, with product CRUD, image upload, and
reCAPTCHA-protected login.

> University group project — 5 members (Been, Deft, Kowfang, Mint, Huge).
> **My role (Deft): Front-end development and UX/UI design.**
> I designed the interface and implemented the client-side pages,
> then integrated them with the team's REST API.

## Tech Stack

| Layer | Technology |
|---|---|
| Front-end | HTML, CSS, JavaScript |
| Back-end | Node.js, Express.js |
| Database | MySQL |
| Other | multer (image upload), reCAPTCHA v2, express-session |
| API Testing | Postman |

## Project Structure

## Features
- Product management: add, edit, delete
- Product search and category browsing
- Image upload via multer
- Login with Google reCAPTCHA v2 verification
- Session-based authentication for admin and customer roles

## My Contributions
- Designed the UI and page layouts before implementation
- Built the client-side pages: product listing, admin product forms,
  login, and search
- Integrated reCAPTCHA v2 into the login flow, including token
  submission and reset handling on validation errors
- Wired the front-end to the REST API and handled error states
- Verified API responses with Postman during integration

## Setup
1. Install dependencies in both `sec2_gr8_fe_src` and `sec2_gr8_ws_src`
   with `npm install`
2. Import `sec2_gr8_database.sql` into MySQL
3. Create a `.env` file in `sec2_gr8_ws_src` (see `.env.example`)
4. Start the web service, then the front-end

## Known Limitations
This was a coursework project and is not production-hardened. Notably,
passwords are stored and compared in plaintext rather than hashed;
a production version would use bcrypt or Argon2. Sample data in the
SQL file is fictional.

## Design

Interface designed in Figma before implementation:
[View design file](https://www.figma.com/design/PQU2elERULsbe3Bgc1I7Fq/KpopAlbum)

**Admin product management**
![Admin product management](docs/screenshots/admin-product-management.png)

**Storefront home**
![Storefront home](docs/screenshots/storefront-home.png)

**Product detail**
![Product detail](docs/screenshots/product-detail.png)

*Screens shown are from the Figma design; implemented pages follow these layouts.*

## Assets

Album artwork shown is the property of the respective entertainment
companies and is used here for non-commercial academic demonstration only.
