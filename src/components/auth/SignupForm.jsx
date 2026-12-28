import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const SignupForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    navigate("/signup", {
      state: {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      },
    });
  };

  return (
    <div className="w-full max-w-[420px] px-8 lg:px-14">
      <h2 className="text-2xl font-semibold tracking-tight text-[#f1eee8]">
        Create your account
      </h2>

      <p className="mt-2 text-sm leading-5 text-[#969088]">
        Join your campus community using your
        <br />
        university email.
      </p>

      <form onSubmit={handleSubmit} className="mt-5">
        <input
          type="text"
          name="firstName"
          placeholder="First Name"
          value={formData.firstName}
          onChange={handleChange}
          required
          className="h-11 w-full rounded-lg border border-white/[0.08] bg-[#3a3733] px-3.5 text-sm text-white outline-none placeholder:text-[#888179] focus:border-[#df6c4f]"
        />

        <input
          type="text"
          name="lastName"
          placeholder="Last Name"
          value={formData.lastName}
          onChange={handleChange}
          required
          className="mt-2.5 h-11 w-full rounded-lg border border-white/[0.08] bg-[#3a3733] px-3.5 text-sm text-white outline-none placeholder:text-[#888179] focus:border-[#df6c4f]"
        />

        <input
          type="email"
          name="email"
          placeholder="you@university.edu"
          value={formData.email}
          onChange={handleChange}
          required
          className="mt-2.5 h-11 w-full rounded-lg border border-white/[0.08] bg-[#3a3733] px-3.5 text-sm text-white outline-none placeholder:text-[#888179] focus:border-[#df6c4f]"
        />

        <input
          type="password"
          name="password"
          placeholder="Create password (min 6 chars)"
          value={formData.password}
          onChange={handleChange}
          required
          minLength={6}
          className="mt-2.5 h-11 w-full rounded-lg border border-white/[0.08] bg-[#3a3733] px-3.5 text-sm text-white outline-none placeholder:text-[#888179] focus:border-[#df6c4f]"
        />

        <input
          type="password"
          name="confirmPassword"
          placeholder="Confirm password"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
          className="mt-2.5 h-11 w-full rounded-lg border border-white/[0.08] bg-[#3a3733] px-3.5 text-sm text-white outline-none placeholder:text-[#888179] focus:border-[#df6c4f]"
        />

        {error && (
          <p className="mt-2.5 rounded-lg border border-[#8d4136] bg-[#51312c] px-3 py-2 text-xs text-[#f3ac98]">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="mt-3 h-11 w-full rounded-lg bg-[#df6c4f] text-sm font-semibold text-white transition hover:bg-[#e7795c] active:scale-[0.99]"
        >
          Continue to profile
        </button>
      </form>

      <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/[0.08] bg-white/[0.06] px-3.5 py-2.5">
        <span className="text-sm text-[#8eb29c]">✓</span>
        <p className="text-xs text-[#aaa49b]">
          <span className="font-semibold text-[#eeeae3]">Two quick steps</span>{" "}
          to join your campus radar
        </p>
      </div>

      <p className="mt-4 text-center text-xs text-[#8e8982]">
        Already have an account?{" "}
        <Link to="/" className="font-medium text-[#df6c4f] hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
};

export default SignupForm;
