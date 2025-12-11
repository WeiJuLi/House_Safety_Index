# Features 

## Tutorial 
- Component: app.tutorial.component.ts 
- This is floating on the app.dc.map.component.ts area and user can click "x" to close and narrow into an icon

## Intereactive form 
- This is floating on the app.dc.map.component.ts area
- User can input two weights and this will change the weights for our HCI index formula and also the HCI index show on  app.dc.map.component.ts popup windows when user click calculate button.
- For each Zip code we will store their home value and crime value inside a json file and store that file in the GCP static storage, we might access that json file through API??

## Chatbot 
- There is an icon floating on the map and once users click that icon, there is a popup chat showing up and user cna chat with that chatbot.
- The chatbot will connect to the aws ai agent and chatbot might receive some charts or text from aws ai agent api and show on the chatbox. 

# Components Structure 

AppWelcomeComponent (page container)
 ├── <app-header>               // Global state + user
 └── <app-dc-map>               // Map area
       ├── <app-tutorial>       // Floating tutorial window
       ├── <app-hci-form>       // Interactive form overlay
       └── <app-chatbot>        // Chatbot icon + popup

Features that are visually and functionally bound to the map should live inside the map’s component tree,
while global elements (like header, nav, auth) stay in the parent shell.

# 
AppWelcomeComponent  ← [page container]
│
├── AppHeaderComponent       ← (Global UI, user info)
│        ↑
│        └── @Input user, @Output userChange
│
└── AppDcMapComponent        ← (Feature container: map + overlays)
         │
         ├── AppTutorialComponent  ← floating tutorial


# app-dc-map 

## Hover and highlight zip code area 
### Directive: 