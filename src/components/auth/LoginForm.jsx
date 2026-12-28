import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { api, getErrorMessage } from "../../utils/api";
import { addUser } from "../../utils/userSlice";

const LoginForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/login", { email, password });
      if (res.data?.success) {
        if (res.data.user) {
          dispatch(addUser(res.data.user));
        } else {
          const prof = await api.get("/profile");
          dispatch(addUser(prof.data?.user || prof.data));
        }
        navigate("/home");
      }
    } catch (err) {
      setError(getErrorMessage(err, "Login failed. Check your credentials."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[420px] px-8 lg:px-14">
      <h2 className="text-2xl font-semibold tracking-tight text-[#f1eee8]">
        Enter with your .edu
      </h2>

      <p className="mt-2 text-sm leading-5 text-[#969088]">
        We check your school email so this stays
        <br />
        students only.
      </p>

      <form onSubmit={handleSubmit} className="mt-5">
        <input
          type="email"
          placeholder="you@university.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="h-11 w-full rounded-lg border border-white/[0.08] bg-[#3a3733] px-3.5 text-sm text-white outline-none placeholder:text-[#888179] focus:border-[#df6c4f]"
        />
        <input
          type="password"
          placeholder="Password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-2.5 h-11 w-full rounded-lg border border-white/[0.08] bg-[#3a3733] px-3.5 text-sm text-white outline-none placeholder:text-[#888179] focus:border-[#df6c4f]"
        />

        {error && (
          <p className="mt-2.5 rounded-lg border border-[#8d4136] bg-[#51312c] px-3 py-2 text-xs text-[#f3ac98]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-2.5 h-11 w-full rounded-lg bg-[#df6c4f] text-sm font-semibold text-white transition hover:bg-[#e7795c] active:scale-[0.99] disabled:opacity-60"
        >
          {loading ? "Logging in…" : "Log in"}
        </button>
      </form>

      <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.06] px-3.5 py-2.5">
        <span className="text-sm text-[#8eb29c]">✓</span>
        <p className="text-xs text-[#aaa49b]">
          <span className="font-semibold text-[#eeeae3]">Students only</span>{" "}
          verified campus community
        </p>
      </div>

      <p className="mt-4 text-center text-xs text-[#8e8982]">
        Don't have an account?{" "}
        <Link
          to="/pre_signup"
          className="font-medium text-[#df6c4f] hover:underline"
        >
          Sign Up
        </Link>
      </p>
    </div>
  );
};

export default LoginForm;
