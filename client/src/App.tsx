import { authClient } from "./lib/auth-client";

function App() {
  const { data: session } = authClient.useSession();

  if (session) {
    return (
      <div>
        <p>
          Signed in as <strong>{session.user.email}</strong>
        </p>
        <button onClick={() => authClient.signOut()}>Sign out</button>
      </div>
    );
  }

  return (
    <button
      onClick={() =>
        authClient.signIn.social({
          provider: "google",
          callbackURL: "http://localhost:5173",
        })
      }
    >
      Sign in with Google
    </button>
  );
}

export default App;
