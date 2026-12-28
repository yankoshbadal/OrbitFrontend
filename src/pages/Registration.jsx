import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import ProfileForm from "../components/registration/ProfileForm";
import ProfilePreview from "../components/registration/ProfilePreview";
import { api, getErrorMessage } from "../utils/api";
import { addUser } from "../utils/userSlice";
import { getAgeFromDob } from "../utils/format";

const Registration = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const accountData = location.state;

  const [profile, setProfile] = useState({
    firstName: accountData?.firstName || "",
    lastName: accountData?.lastName || "",
    dob: "2004-05-15",
    gender: "Male",
    pronouns: "",
    campus: "GGV",
    course: "",
    year: "1st year",
    hometown: "",
    interestedIn: "Everyone",
    hobbies: ["Coding"],
    bio: "",
    photo: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!accountData?.email || !accountData?.password) {
    return <Navigate to="/pre_signup" replace />;
  }

  const updateProfile = (field, value) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async () => {
    setError("");
    if (!profile.firstName.trim() || !profile.course.trim() || !profile.campus.trim()) {
      setError("Please fill in your name, campus, and course.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/signup", {
        email: accountData.email,
        password: accountData.password,
        firstName: profile.firstName.trim(),
        lastName: (profile.lastName || accountData.lastName || "").trim() || "-",
        dob: profile.dob,
        gender: profile.gender,
        pronouns: profile.pronouns,
        campus: profile.campus.trim(),
        stream: profile.course.trim(),
        year: profile.year,
        homeTown: profile.hometown.trim(),
        interestedIn: profile.interestedIn,
        hobbies: profile.hobbies,
        bio: profile.bio.trim(),
        profileImageUrl: profile.photo || "",
      });

      if (res.data?.success && res.data?.user) {
        dispatch(addUser(res.data.user));
        navigate("/home", { replace: true });
      }
    } catch (err) {
      setError(getErrorMessage(err, "Could not complete registration."));
    } finally {
      setSubmitting(false);
    }
  };

  const previewProfile = {
    name: `${profile.firstName} ${profile.lastName}`.trim() || "Your name",
    age: getAgeFromDob(profile.dob) || "",
    course: profile.course || profile.campus,
    photo: profile.photo,
  };

  return (
    <main className="min-h-screen bg-[#1d1c1a] text-white">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[1fr_395px]">
        <section className="px-6 py-6 sm:px-[60px]">
          <div className="max-w-[560px]">
            <div className="mb-7">
              <div className="mb-2 mt-4 flex items-center gap-2 text-[11px] font-semibold tracking-[1.5px] text-[#b8b3ad]">
                <span className="h-2 w-2 rounded-full bg-[#7caf91]" />
                ALMOST THERE · {accountData.email}
              </div>

              <h1 className="font-serif text-[29px] font-bold">
                Build your profile
              </h1>

              <p className="mt-1 text-[13px] text-[#aaa49d]">
                Give people enough to start a real conversation.
              </p>
            </div>

            <ProfileForm
              profile={profile}
              updateProfile={updateProfile}
              onSubmit={handleSubmit}
              submitting={submitting}
              error={error}
            />
          </div>
        </section>

        <aside className="hidden min-h-screen items-start justify-center border-l border-[#393632] bg-[#302d29] pt-[180px] lg:col-start-2 lg:row-start-1 lg:flex">
          <ProfilePreview profile={previewProfile} />
        </aside>
      </div>
    </main>
  );
};

export default Registration;
