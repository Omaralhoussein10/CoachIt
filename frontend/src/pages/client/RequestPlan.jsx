import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ClipboardList,
  UserRound,
  Dumbbell,
  Salad,
  Check,
  CheckCircle2,
  TriangleAlert,
  Send,
  LoaderCircle,
  ArrowRight,
  Mars,
  Venus,
  Sprout,
  Zap,
  Flame,
  CreditCard,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { DashLayout } from "../../components/Navbar";

const iFocus = (e) => {
  e.target.style.borderColor = "var(--electric)";
  e.target.style.boxShadow = "0 0 0 3px rgba(0,212,255,0.08)";
};

const iBlur = (e) => {
  e.target.style.borderColor = "rgba(0,212,255,0.1)";
  e.target.style.boxShadow = "none";
};

const inputStyle = {
  width: "100%",
  padding: "13px 16px",
  borderRadius: "10px",
  boxSizing: "border-box",
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(0,212,255,0.1)",
  color: "var(--text)",
  fontSize: "0.92rem",
  outline: "none",
  transition: "var(--transition)",
};

const packages = [
  {
    key: "starter",
    name: "STARTER",
    price: 29,
    color: "var(--electric)",
    glow: "rgba(0,212,255,0.18)",
    note: "Choose Workout OR Diet",
    features: [
      "1 Plan (Workout OR Diet)",
      "Monthly Check-in",
      "Message Support",
      "Exercise Video Library",
    ],
  },
  {
    key: "pro",
    name: "PRO",
    price: 59,
    color: "var(--neon)",
    glow: "rgba(57,255,20,0.18)",
    badge: "MOST POPULAR",
    note: "Workout + Diet included",
    features: [
      "Both Workout + Diet Plans",
      "Weekly Check-ins",
      "Priority Messaging",
      "Full Food Library Access",
      "Custom Macro Targets",
    ],
  },
  {
    key: "elite",
    name: "ELITE",
    price: 99,
    color: "#ff9f68",
    glow: "rgba(255,159,104,0.2)",
    note: "Premium coaching package",
    features: [
      "Everything in Pro",
      "Daily Coach Access",
      "Form Review Videos",
      "Supplement Guidance",
      "Bi-weekly Plan Updates",
    ],
  },
];

function Section({ icon, title, children }) {
  return (
    <div
      style={{
        background: "var(--surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-lg)",
        padding: "28px",
        marginBottom: "20px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "24px",
          paddingBottom: "16px",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <span
          style={{
            color: "var(--electric)",
            display: "inline-flex",
            alignItems: "center",
          }}
        >
          {icon}
        </span>

        <span
          style={{
            fontWeight: 700,
            fontSize: "0.8rem",
            letterSpacing: "2px",
            textTransform: "uppercase",
            color: "var(--text-dim)",
          }}
        >
          {title}
        </span>
      </div>

      {children}
    </div>
  );
}

function LB({ children, opt }) {
  return (
    <label
      style={{
        display: "block",
        fontSize: "0.72rem",
        fontWeight: 700,
        color: "var(--text-muted)",
        letterSpacing: "1px",
        textTransform: "uppercase",
        marginBottom: "7px",
      }}
    >
      {children}

      {opt && (
        <span
          style={{
            color: "rgba(232,244,248,0.2)",
            fontWeight: 400,
            textTransform: "none",
            marginLeft: "4px",
          }}
        >
          (opt)
        </span>
      )}

      {!opt && (
        <span style={{ color: "var(--electric)", marginLeft: "3px" }}>*</span>
      )}
    </label>
  );
}

export default function RequestPlan() {
  const { user, authFetch } = useAuth();
  const navigate = useNavigate();

  const [selectedPackage, setSelectedPackage] = useState("pro");

  const [plans, setPlans] = useState({
    workout: true,
    diet: true,
  });

  const [form, setForm] = useState({
    fullName: user
      ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
      : "",
    age: user?.profile?.age || "",
    weight: user?.profile?.weightKg || "",
    height: user?.profile?.heightCm || "",
    gender: user?.profile?.gender || "",
    level: user?.profile?.level || "",
    phone: user?.phone || "",
    notes: "",
  });

  const [payment, setPayment] = useState({
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const currentPackage = packages.find((pkg) => pkg.key === selectedPackage);

  const set = (key) => (event) => {
    setForm((prev) => ({
      ...prev,
      [key]: event.target.value,
    }));
  };

  const setPay = (key) => (event) => {
    let value = event.target.value;

    if (key === "cardNumber") {
      value = value
        .replace(/\D/g, "")
        .slice(0, 16)
        .replace(/(.{4})/g, "$1 ")
        .trim();
    }

    if (key === "expiry") {
      value = value.replace(/\D/g, "").slice(0, 4);
      if (value.length >= 3) value = `${value.slice(0, 2)}/${value.slice(2)}`;
    }

    if (key === "cvv") {
      value = value.replace(/\D/g, "").slice(0, 4);
    }

    setPayment((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const selectPackage = (packageKey) => {
    setSelectedPackage(packageKey);

    if (packageKey === "starter") {
      setPlans({ workout: true, diet: false });
      return;
    }

    setPlans({ workout: true, diet: true });
  };

  const toggleStarterPlan = (planKey) => {
    if (selectedPackage !== "starter") return;

    setPlans({
      workout: planKey === "workout",
      diet: planKey === "diet",
    });
  };

  const validatePayment = () => {
    const cardDigits = payment.cardNumber.replace(/\s/g, "");

    if (
      !payment.cardName ||
      !payment.cardNumber ||
      !payment.expiry ||
      !payment.cvv
    ) {
      return "Please fill in all payment fields.";
    }

    if (cardDigits.length !== 16) {
      return "Card number must be 16 digits.";
    }

    if (!/^\d{2}\/\d{2}$/.test(payment.expiry)) {
      return "Expiry date must be in MM/YY format.";
    }

    if (payment.cvv.length < 3) {
      return "CVV must be at least 3 digits.";
    }

    return "";
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (!selectedPackage) {
      setError("Please choose a package.");
      return;
    }

    if (!plans.workout && !plans.diet) {
      setError("Select at least one plan type.");
      return;
    }

    if (
      !form.fullName ||
      !form.age ||
      !form.weight ||
      !form.height ||
      !form.gender ||
      !form.level
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    const paymentError = validatePayment();
    if (paymentError) {
      setError(paymentError);
      return;
    }

    setLoading(true);

    try {
      const packageNote = `Selected Package: ${currentPackage.name} - $${currentPackage.price}/mo`;
      const userNotes = form.notes ? `\nClient Notes: ${form.notes}` : "";

      await authFetch("/plan-requests", {
        method: "POST",
        body: JSON.stringify({
          wantsWorkout: plans.workout,
          wantsDiet: plans.diet,
          fullName: form.fullName,
          age: parseInt(form.age, 10),
          weightKg: parseFloat(form.weight),
          heightCm: parseFloat(form.height),
          gender: form.gender,
          level: form.level,
          phone: form.phone || null,
          notes: `${packageNote}${userNotes}`,
        }),
      });

      setDone(true);
    } catch (err) {
      setError(err.message || "Failed to send request. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <DashLayout>
        <div
          style={{
            padding: "40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "80vh",
          }}
        >
          <div
            style={{
              maxWidth: "520px",
              width: "100%",
              textAlign: "center",
              background: "var(--surface)",
              border: "1px solid rgba(0,229,160,0.2)",
              borderRadius: "var(--radius-xl)",
              padding: "56px 40px",
            }}
          >
            <CheckCircle2
              size={64}
              style={{
                color: "var(--success)",
                marginBottom: "16px",
                filter: "drop-shadow(0 0 16px rgba(0,229,160,0.4))",
              }}
            />

            <h2
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: "2rem",
                color: "var(--success)",
                letterSpacing: "2px",
                marginBottom: "14px",
              }}
            >
              PAYMENT SUCCESSFUL!
            </h2>

            <p
              style={{
                color: "var(--text-dim)",
                lineHeight: 1.8,
                marginBottom: "24px",
                fontSize: "0.92rem",
              }}
            >
              Your payment was completed successfully and your plan request has
              been sent to the coach.
              <br />
              Once approved, your plan will appear in{" "}
              <strong style={{ color: "var(--text)" }}>My Plans</strong>.
            </p>

            <div
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "14px",
                padding: "16px",
                marginBottom: "28px",
              }}
            >
              <div
                style={{
                  color: currentPackage.color,
                  fontWeight: 900,
                  letterSpacing: "1px",
                  marginBottom: "6px",
                }}
              >
                {currentPackage.name} - ${currentPackage.price}/mo
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  justifyContent: "center",
                  flexWrap: "wrap",
                }}
              >
                {plans.workout && (
                  <span
                    style={{
                      background: "rgba(0,212,255,0.1)",
                      border: "1px solid rgba(0,212,255,0.2)",
                      borderRadius: "50px",
                      padding: "6px 16px",
                      fontSize: "0.82rem",
                      color: "var(--electric)",
                      fontWeight: 600,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <Dumbbell size={15} />
                    Workout Plan
                  </span>
                )}

                {plans.diet && (
                  <span
                    style={{
                      background: "rgba(57,255,20,0.08)",
                      border: "1px solid rgba(57,255,20,0.2)",
                      borderRadius: "50px",
                      padding: "6px 16px",
                      fontSize: "0.82rem",
                      color: "var(--neon)",
                      fontWeight: 600,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <Salad size={15} />
                    Diet Plan
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={() => navigate("/client/plans")}
              style={{
                padding: "13px 32px",
                borderRadius: "10px",
                background: "var(--electric)",
                color: "var(--void)",
                fontWeight: 800,
                fontSize: "0.9rem",
                border: "none",
                cursor: "pointer",
                boxShadow: "var(--glow-sm)",
                transition: "var(--transition)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              VIEW MY PLANS
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      </DashLayout>
    );
  }

  return (
    <DashLayout>
      <div style={{ padding: "36px 32px", maxWidth: "1180px" }}>
        <div style={{ marginBottom: "36px" }}>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: "clamp(2rem,4vw,2.8rem)",
              letterSpacing: "1px",
              marginBottom: "8px",
            }}
          >
            REQUEST YOUR <span style={{ color: "var(--electric)" }}>PLAN</span>
          </h1>

          <p
            style={{
              color: "var(--text-dim)",
              fontSize: "0.9rem",
              lineHeight: 1.7,
            }}
          >
            Choose your coaching package, complete the fake payment, and your
            request will be sent to the coach.
          </p>
        </div>

        {error && (
          <div
            style={{
              background: "rgba(255,71,87,0.08)",
              border: "1px solid rgba(255,71,87,0.2)",
              borderRadius: "10px",
              padding: "12px 16px",
              color: "var(--danger)",
              fontSize: "0.85rem",
              marginBottom: "20px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              maxWidth: "700px",
            }}
          >
            <TriangleAlert size={17} />
            {error}
          </div>
        )}

        <form onSubmit={submit}>
          <Section icon={<CreditCard size={19} />} title="Choose Your Package">
            <div className="pricing-grid">
              {packages.map((pkg) => {
                const active = selectedPackage === pkg.key;

                return (
                  <div
                    key={pkg.key}
                    onClick={() => selectPackage(pkg.key)}
                    style={{
                      position: "relative",
                      cursor: "pointer",
                      padding: "28px",
                      minHeight: "360px",
                      borderRadius: "24px",
                      background: active
                        ? `linear-gradient(180deg, ${pkg.glow}, rgba(255,255,255,0.025))`
                        : "rgba(255,255,255,0.025)",
                      border: `2px solid ${active ? pkg.color : "var(--border-subtle)"}`,
                      boxShadow: active ? `0 0 35px ${pkg.glow}` : "none",
                      transition: "var(--transition)",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    {pkg.badge && (
                      <div
                        style={{
                          position: "absolute",
                          top: "-16px",
                          left: "50%",
                          transform: "translateX(-50%)",
                          background: "var(--neon)",
                          color: "var(--void)",
                          borderRadius: "999px",
                          padding: "7px 18px",
                          fontSize: "0.68rem",
                          fontWeight: 900,
                          letterSpacing: "1.5px",
                          boxShadow: "0 0 18px rgba(57,255,20,0.45)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {pkg.badge}
                      </div>
                    )}

                    <div
                      style={{
                        color: pkg.color,
                        fontWeight: 900,
                        fontSize: "0.9rem",
                        letterSpacing: "2px",
                        marginBottom: "18px",
                      }}
                    >
                      {pkg.name}
                    </div>

                    <div style={{ marginBottom: "8px" }}>
                      <span
                        style={{
                          fontFamily: "var(--font-display)",
                          fontSize: "3.6rem",
                          lineHeight: 1,
                          fontWeight: 900,
                          color: "var(--text)",
                          textShadow: `0 0 18px ${pkg.glow}`,
                        }}
                      >
                        ${pkg.price}
                      </span>
                      <span
                        style={{
                          color: "var(--text-muted)",
                          marginLeft: "4px",
                        }}
                      >
                        /mo
                      </span>
                    </div>

                    <div
                      style={{
                        color: "var(--text-muted)",
                        fontSize: "0.82rem",
                        marginBottom: "24px",
                      }}
                    >
                      {pkg.note}
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gap: "13px",
                        marginBottom: "24px",
                      }}
                    >
                      {pkg.features.map((feature) => (
                        <div
                          key={feature}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            color: "var(--text-dim)",
                            fontSize: "0.88rem",
                            fontWeight: 600,
                          }}
                        >
                          <CheckCircle2
                            size={18}
                            style={{ color: pkg.color, flexShrink: 0 }}
                          />
                          {feature}
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => selectPackage(pkg.key)}
                      style={{
                        marginTop: "auto",
                        width: "100%",
                        padding: "13px 18px",
                        borderRadius: "12px",
                        border: `2px solid ${pkg.color}`,
                        background: active ? pkg.color : "transparent",
                        color: active ? "var(--void)" : pkg.color,
                        fontWeight: 900,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "8px",
                      }}
                    >
                      {active ? "SELECTED" : "SELECT PLAN"}
                      <ArrowRight size={17} />
                    </button>
                  </div>
                );
              })}
            </div>
          </Section>

          <Section icon={<ClipboardList size={19} />} title="Plan Type">
            {selectedPackage === "starter" ? (
              <>
                <p
                  style={{
                    color: "var(--text-muted)",
                    fontSize: "0.85rem",
                    marginTop: "-8px",
                    marginBottom: "16px",
                  }}
                >
                  Starter includes one plan only. Choose either Workout or Diet.
                </p>

                <div className="two-grid">
                  {[
                    {
                      key: "workout",
                      icon: <Dumbbell size={25} />,
                      title: "Workout Plan",
                      desc: "Custom training program with YouTube guides",
                      color: "var(--electric)",
                    },
                    {
                      key: "diet",
                      icon: <Salad size={25} />,
                      title: "Diet Plan",
                      desc: "Personalized nutrition & meal schedule",
                      color: "var(--neon)",
                    },
                  ].map((plan) => (
                    <div
                      key={plan.key}
                      onClick={() => toggleStarterPlan(plan.key)}
                      style={{
                        padding: "20px 18px",
                        borderRadius: "12px",
                        cursor: "pointer",
                        border: `2px solid ${plans[plan.key] ? plan.color : "var(--border-subtle)"}`,
                        background: plans[plan.key]
                          ? "rgba(0,212,255,0.06)"
                          : "rgba(255,255,255,0.02)",
                        transition: "var(--transition)",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "14px",
                      }}
                    >
                      <span
                        style={{
                          flexShrink: 0,
                          marginTop: "2px",
                          color: plan.color,
                        }}
                      >
                        {plan.icon}
                      </span>

                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontWeight: 700,
                            fontSize: "0.9rem",
                            color: plans[plan.key] ? plan.color : "var(--text)",
                            marginBottom: "4px",
                          }}
                        >
                          {plan.title}
                        </div>

                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--text-muted)",
                            lineHeight: 1.5,
                          }}
                        >
                          {plan.desc}
                        </div>
                      </div>

                      <div
                        style={{
                          width: "22px",
                          height: "22px",
                          borderRadius: "50%",
                          flexShrink: 0,
                          background: plans[plan.key]
                            ? plan.color
                            : "transparent",
                          border: `2px solid ${plans[plan.key] ? plan.color : "var(--border)"}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "var(--void)",
                        }}
                      >
                        {plans[plan.key] && <Check size={14} strokeWidth={4} />}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div
                style={{
                  border: "1px solid rgba(57,255,20,0.18)",
                  background: "rgba(57,255,20,0.06)",
                  borderRadius: "14px",
                  padding: "18px",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  color: "var(--text-dim)",
                  fontWeight: 600,
                }}
              >
                <ShieldCheck size={24} style={{ color: "var(--neon)" }} />
                {currentPackage.name} includes both Workout Plan and Diet Plan.
              </div>
            )}
          </Section>

          <Section icon={<UserRound size={19} />} title="Personal Information">
            <div style={{ marginBottom: "16px" }}>
              <LB>Full Name</LB>
              <input
                style={inputStyle}
                type="text"
                placeholder="John Doe"
                value={form.fullName}
                onChange={set("fullName")}
                onFocus={iFocus}
                onBlur={iBlur}
              />
            </div>

            <div className="two-grid">
              <div style={{ marginBottom: "16px" }}>
                <LB>Age</LB>
                <input
                  style={inputStyle}
                  type="number"
                  placeholder="25"
                  min="10"
                  max="100"
                  value={form.age}
                  onChange={set("age")}
                  onFocus={iFocus}
                  onBlur={iBlur}
                />
              </div>

              <div style={{ marginBottom: "16px" }}>
                <LB opt>Phone</LB>
                <input
                  style={inputStyle}
                  type="tel"
                  placeholder="+961 XX XXX XXX"
                  value={form.phone}
                  onChange={set("phone")}
                  onFocus={iFocus}
                  onBlur={iBlur}
                />
              </div>

              <div style={{ marginBottom: "16px" }}>
                <LB>Weight (kg)</LB>
                <input
                  style={inputStyle}
                  type="number"
                  placeholder="75"
                  min="30"
                  max="300"
                  value={form.weight}
                  onChange={set("weight")}
                  onFocus={iFocus}
                  onBlur={iBlur}
                />
              </div>

              <div style={{ marginBottom: "16px" }}>
                <LB>Height (cm)</LB>
                <input
                  style={inputStyle}
                  type="number"
                  placeholder="175"
                  min="100"
                  max="250"
                  value={form.height}
                  onChange={set("height")}
                  onFocus={iFocus}
                  onBlur={iBlur}
                />
              </div>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <LB>Gender</LB>

              <div className="two-grid">
                {[
                  { value: "male", icon: <Mars size={17} />, label: "Male" },
                  {
                    value: "female",
                    icon: <Venus size={17} />,
                    label: "Female",
                  },
                ].map((gender) => (
                  <button
                    key={gender.value}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, gender: gender.value }))
                    }
                    style={{
                      padding: "11px",
                      borderRadius: "10px",
                      cursor: "pointer",
                      fontWeight: 600,
                      fontSize: "0.88rem",
                      border: `2px solid ${
                        form.gender === gender.value
                          ? "var(--electric)"
                          : "var(--border-subtle)"
                      }`,
                      background:
                        form.gender === gender.value
                          ? "rgba(0,212,255,0.08)"
                          : "rgba(255,255,255,0.02)",
                      color:
                        form.gender === gender.value
                          ? "var(--electric)"
                          : "var(--text-dim)",
                      transition: "var(--transition)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "7px",
                    }}
                  >
                    {gender.icon}
                    {gender.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <LB>Fitness Level</LB>

              <div className="level-grid">
                {[
                  {
                    value: "beginner",
                    icon: <Sprout size={16} />,
                    label: "Beginner",
                  },
                  {
                    value: "intermediate",
                    icon: <Zap size={16} />,
                    label: "Intermediate",
                  },
                  {
                    value: "advanced",
                    icon: <Flame size={16} />,
                    label: "Advanced",
                  },
                ].map((level) => (
                  <button
                    key={level.value}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, level: level.value }))
                    }
                    style={{
                      padding: "11px 6px",
                      borderRadius: "10px",
                      cursor: "pointer",
                      fontWeight: 600,
                      fontSize: "0.82rem",
                      border: `2px solid ${
                        form.level === level.value
                          ? "var(--electric)"
                          : "var(--border-subtle)"
                      }`,
                      background:
                        form.level === level.value
                          ? "rgba(0,212,255,0.08)"
                          : "rgba(255,255,255,0.02)",
                      color:
                        form.level === level.value
                          ? "var(--electric)"
                          : "var(--text-dim)",
                      transition: "var(--transition)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                    }}
                  >
                    {level.icon}
                    {level.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <LB opt>Additional Notes</LB>
              <textarea
                style={{
                  ...inputStyle,
                  minHeight: "88px",
                  resize: "vertical",
                }}
                placeholder="Injuries, goals, medical conditions, preferences..."
                value={form.notes}
                onChange={set("notes")}
                onFocus={iFocus}
                onBlur={iBlur}
              />
            </div>
          </Section>

          <Section icon={<CreditCard size={19} />} title="Fake Payment">
            <div
              style={{
                background: "rgba(0,212,255,0.05)",
                border: "1px solid rgba(0,212,255,0.14)",
                borderRadius: "14px",
                padding: "16px",
                marginBottom: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "14px",
                flexWrap: "wrap",
              }}
            >
              <div>
                <div
                  style={{
                    color: currentPackage.color,
                    fontWeight: 900,
                    letterSpacing: "1px",
                  }}
                >
                  {currentPackage.name} PACKAGE
                </div>
                <div
                  style={{
                    color: "var(--text-muted)",
                    fontSize: "0.86rem",
                    marginTop: "4px",
                  }}
                >
                  This is a fake frontend-only payment for the demo.
                </div>
              </div>

              <div
                style={{
                  color: "var(--text)",
                  fontSize: "1.7rem",
                  fontFamily: "var(--font-display)",
                  fontWeight: 900,
                }}
              >
                ${currentPackage.price}
                <span
                  style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}
                >
                  /mo
                </span>
              </div>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <LB>Name on Card</LB>
              <input
                style={inputStyle}
                type="text"
                placeholder="Jihad Yaghie"
                value={payment.cardName}
                onChange={setPay("cardName")}
                onFocus={iFocus}
                onBlur={iBlur}
              />
            </div>

            <div style={{ marginBottom: "16px" }}>
              <LB>Card Number</LB>
              <input
                style={inputStyle}
                type="text"
                inputMode="numeric"
                placeholder="4242 4242 4242 4242"
                value={payment.cardNumber}
                onChange={setPay("cardNumber")}
                onFocus={iFocus}
                onBlur={iBlur}
              />
            </div>

            <div className="two-grid">
              <div style={{ marginBottom: "16px" }}>
                <LB>Expiry</LB>
                <input
                  style={inputStyle}
                  type="text"
                  inputMode="numeric"
                  placeholder="MM/YY"
                  value={payment.expiry}
                  onChange={setPay("expiry")}
                  onFocus={iFocus}
                  onBlur={iBlur}
                />
              </div>

              <div style={{ marginBottom: "16px" }}>
                <LB>CVV</LB>
                <input
                  style={inputStyle}
                  type="password"
                  inputMode="numeric"
                  placeholder="123"
                  value={payment.cvv}
                  onChange={setPay("cvv")}
                  onFocus={iFocus}
                  onBlur={iBlur}
                />
              </div>
            </div>
          </Section>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              maxWidth: "700px",
              padding: "16px",
              borderRadius: "12px",
              border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              background: loading ? "rgba(0,212,255,0.4)" : "var(--electric)",
              color: "var(--void)",
              fontWeight: 800,
              fontSize: "1rem",
              letterSpacing: "0.5px",
              boxShadow: "0 0 30px rgba(0,212,255,0.25)",
              transition: "var(--transition)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={18}
                  style={{ animation: "spin 1s linear infinite" }}
                />
                PROCESSING PAYMENT...
              </>
            ) : (
              <>
                <Send size={18} />
                PAY & SEND REQUEST TO COACH
              </>
            )}
          </button>
        </form>
      </div>

      <style>{`
        input::placeholder,
        textarea::placeholder {
          color: rgba(232,244,248,0.16);
        }

        .pricing-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }

        .two-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .level-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }

        @media (max-width: 980px) {
          .pricing-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 640px) {
          .two-grid,
          .level-grid {
            grid-template-columns: 1fr;
          }
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }

          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </DashLayout>
  );
}
