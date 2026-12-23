# MediaReactions

MediaReactions is a mobile app for sharing reactions to games, shows, and other media. Reaction posts expire after 24 hours.

I built MediaReactions after having plot points in games and shows spoiled for me. I wanted a place where people could talk about what just happened, with the shared understanding that spoilers are expected and welcome.

## Run on the iOS Simulator

You’ll need a Mac with Node.js and npm, Xcode with its command-line tools, and an installed iOS Simulator runtime. Install the runtime from **Xcode > Settings > Components**. [Expo’s iOS Simulator setup guide](https://docs.expo.dev/workflow/ios-simulator/)

1. Install the project dependencies from the repository root.

   ```sh
   npm install
   ```

2. Create a `.env.local` file in the repository root with the URL and public anon key for a Supabase project configured for MediaReactions. [Expo’s environment variable guide](https://docs.expo.dev/guides/environment-variables/)

   ```dotenv
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

3. Open **Xcode > Open Developer Tool > Simulator**. Then build and launch the app.

   ```sh
   npm run ios
   ```

After the development build is installed, run `npm start` and press `i` in the terminal to open it in the simulator. Run `npm run ios` again when native dependencies or native configuration change. [Expo’s local development build guide](https://docs.expo.dev/guides/local-app-development/)
