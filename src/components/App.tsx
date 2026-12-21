import "../App.css";

import { BrowserRouter, Route, Switch } from "react-router-dom";
import { GameRoom } from "./gameplay/GameRoom";
import { CommonFooter } from "./common/CommonFooter";
import { LandingPage } from "./common/LandingPage";

function App() {
  return (
      <main className="app">
        <BrowserRouter>
          <Switch>
            <Route path="/:roomId">
              <GameRoom />
            </Route>
            <Route path="/">
              <LandingPage />
            </Route>
          </Switch>
          <CommonFooter />
        </BrowserRouter>
      </main>
  );
}

export default App;
