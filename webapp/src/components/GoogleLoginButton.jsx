import { useGoogleLoginMutation } from "../features/auth/authApi";
import { useEffect } from "react";

function GoogleLoginButton() {
  const [googleLogin] = useGoogleLoginMutation();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (res) => {
          googleLogin(res.credential);
        },
      });

      window.google.accounts.id.renderButton(
        document.getElementById("googleBtn"),
        { theme: "outline", size: "large" }
      );
    };
  }, []);

  return <div id="googleBtn"></div>;
}

export default GoogleLoginButton;
