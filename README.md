# CartShare - Collaborative Shopping Ecosystem

CartShare is a responsive, frontend-only collaborative shopping application for roommates, families, hostels, offices, and travel groups. It combines a shared cart, room system, delivery tracker, activity feed, expense split, and printable receipt.

## Features

- Simulated registration and login
- Create and join shopping rooms with unique codes
- Shared cart with quantities, categories, purchases, search, filters, and sorting
- Free-delivery threshold tracker
- Room members and real-time activity feed
- Equal and item-based expense summaries
- Printable shopping receipt
- LocalStorage persistence
- Cross-tab synchronization through BroadcastChannel
- Responsive desktop, tablet, and mobile layouts

## Technology

- HTML5
- CSS3
- JavaScript ES6+
- Bootstrap 5
- Font Awesome
- Browser LocalStorage
- Browser BroadcastChannel API

This project intentionally has no backend. Authentication is for demonstration and is not secure enough for production.

## Folder structure

```text
CartShare/
├── index.html
├── login.html
├── register.html
├── dashboard.html
├── room.html
├── receipt.html
├── README.md
├── css/
├── js/
└── assets/images/
```

## Run locally

No build step or package installation is required.

1. Download or clone the project.
2. Open the project folder.
3. Start a local server, for example:
   ```bash
   npx serve .
   ```
4. Open the URL printed by the server, usually `http://localhost:3000`.

You can also open `index.html` directly, though a local server is recommended.

## Registration and login

1. Open `register.html`.
2. Enter a name, email, and password of at least six characters.
3. Submit the form to create the account and sign in.
4. Use `login.html` for subsequent sessions.

CartShare stores accounts in browser LocalStorage. Data belongs to this browser and origin.

## Create or join a room

- On the dashboard, click **Create room** and enter a room name.
- Copy the generated six-character room code.
- In another account or browser profile, create or log in to another account and click **Join room**.
- Enter the exact room code.

## Manage shopping items

Open **Shared cart** to add items, edit names or prices, adjust quantities, mark purchases, and remove items.

Use the search and filter controls to locate items quickly. Sorting options include name, recently added, and price.

## Test cross-tab synchronization

1. Start the local server.
2. Sign in in two browser tabs.
3. Join both tabs to the same room.
4. Add, edit, purchase, or remove an item in one tab.
5. The other tab receives the update through BroadcastChannel and refreshes from LocalStorage.

BroadcastChannel works between tabs and windows on the same browser and origin. It does not synchronize devices or users over the internet.

## Receipt and printing

Open **Receipt** from the sidebar. Select Equal Split or Item-Based Split, then click **Print receipt**.

The print stylesheet removes navigation and controls and prints only the receipt sheet.

## Expense splitting

- **Equal split** divides the full cart value equally among active room members.
- **Item-based split** shows the total value added by each participant.

## Limits

- Accounts and data are not encrypted or suitable for real personal information.
- Other browsers and different computers cannot share LocalStorage or BroadcastChannel updates.
- True multi-device collaboration requires a server and database.
- Clearing browser data deletes all CartShare data.

## Git setup

```bash
git init
git add .
git commit -m "Create CartShare collaborative shopping app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

Create the GitHub repository first, replace the placeholder URL, and run the commands.

## Deployment

### GitHub Pages

1. Push the project to GitHub.
2. Open **Settings > Pages**.
3. Select the `main` branch and root folder.
4. Save and open the generated Pages URL.

### Netlify

1. Create a new Netlify project.
2. Import the GitHub repository or drag in the project folder.
3. Use no build command and set the publish directory to the project root.

### Vercel

1. Import the repository in Vercel.
2. Use a static framework preset or no framework.
3. Set the output directory to the project root.
