export default function PricingPage() {
    return (
        <main
            className="container"
            style={{
                padding: "4rem 1.5rem",
                minHeight: "calc(100vh - 120px)",
            }}
        >
            <div style={{ maxWidth: "600px", margin: "0 auto" }}>
                <p
                    style={{
                        fontSize: "0.75rem",
                        color: "#525252",
                        letterSpacing: "0.2em",
                        textTransform: "uppercase",
                        marginBottom: "1rem",
                        fontWeight: 700,
                    }}
                >
                    PRICING
                </p>

                <h1
                    style={{
                        fontSize: "2.5rem",
                        lineHeight: 1.1,
                        marginBottom: "1rem",
                    }}
                >
                    NO BS.
                    <br />
                    <span style={{ color: "#525252" }}>JUST ONE PLAN.</span>
                </h1>

                <p
                    style={{
                        color: "#737373",
                        fontSize: "1rem",
                        marginBottom: "3rem",
                    }}
                >
                    Basic repo explanation is free. Forever. No sign-up.
                    <br />
                    Change Impact Analysis is the paid feature — coming soon.
                </p>

                <hr className="divider" />

                {/* Free tier */}
                <div
                    style={{
                        border: "2px solid #262626",
                        padding: "2rem",
                        marginBottom: "1rem",
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "1.5rem",
                        }}
                    >
                        <h2 style={{ fontSize: "1.25rem", margin: 0 }}>FREE</h2>
                        <span style={{ fontSize: "2rem", fontWeight: 800, color: "#fff" }}>
                            ₹0
                        </span>
                    </div>

                    <ul
                        style={{
                            listStyle: "none",
                            padding: 0,
                            fontSize: "0.875rem",
                            color: "#a3a3a3",
                        }}
                    >
                        {[
                            "Full repo explanation",
                            "All explanation depths",
                            "Folder-by-folder breakdown",
                            "Entry point identification",
                            "Must-read files list",
                            "Data flow analysis",
                            "Export as Markdown",
                            "No login required",
                        ].map((item) => (
                            <li
                                key={item}
                                style={{
                                    padding: "0.5rem 0",
                                    borderBottom: "1px solid #1a1a1a",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.75rem",
                                }}
                            >
                                <span style={{ color: "#22c55e", fontSize: "0.75rem" }}>
                                    ✓
                                </span>
                                {item}
                            </li>
                        ))}
                    </ul>

                    <a
                        href="/"
                        className="btn btn-primary"
                        style={{
                            width: "100%",
                            marginTop: "1.5rem",
                            textDecoration: "none",
                            textAlign: "center",
                        }}
                    >
                        START EXPLAINING →
                    </a>
                </div>

                {/* Pro tier (coming soon) */}
                <div
                    style={{
                        border: "2px solid #404040",
                        padding: "2rem",
                        position: "relative",
                        opacity: 0.6,
                    }}
                >
                    <div
                        style={{
                            position: "absolute",
                            top: "-1px",
                            right: "-1px",
                            background: "#404040",
                            color: "#000",
                            padding: "0.25rem 0.75rem",
                            fontSize: "0.625rem",
                            fontWeight: 700,
                            letterSpacing: "0.1em",
                        }}
                    >
                        COMING SOON
                    </div>

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "1.5rem",
                        }}
                    >
                        <h2 style={{ fontSize: "1.25rem", margin: 0 }}>PRO</h2>
                        <span style={{ fontSize: "2rem", fontWeight: 800, color: "#fff" }}>
                            ₹99
                            <span style={{ fontSize: "0.75rem", color: "#525252" }}>
                                /repo
                            </span>
                        </span>
                    </div>

                    <ul
                        style={{
                            listStyle: "none",
                            padding: 0,
                            fontSize: "0.875rem",
                            color: "#a3a3a3",
                        }}
                    >
                        {[
                            "Everything in Free",
                            "Change Impact Analysis",
                            "File dependency mapping",
                            "Risk level assessment",
                            "Priority support",
                        ].map((item) => (
                            <li
                                key={item}
                                style={{
                                    padding: "0.5rem 0",
                                    borderBottom: "1px solid #1a1a1a",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.75rem",
                                }}
                            >
                                <span style={{ color: "#525252", fontSize: "0.75rem" }}>✓</span>
                                {item}
                            </li>
                        ))}
                    </ul>

                    <button
                        className="btn btn-secondary"
                        disabled
                        style={{ width: "100%", marginTop: "1.5rem" }}
                    >
                        COMING SOON
                    </button>
                </div>

                <p
                    style={{
                        fontSize: "0.75rem",
                        color: "#404040",
                        textAlign: "center",
                        marginTop: "2rem",
                    }}
                >
                    Payment via Razorpay · UPI · Cards · Net Banking
                </p>
            </div>
        </main>
    );
}
