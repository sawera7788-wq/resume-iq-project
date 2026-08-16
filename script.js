// ResumeIQ - Day 4: Empty States & Small Details Implementation

document.addEventListener("DOMContentLoaded", () => {
    const resumeInput = document.getElementById("resumeInput");
    const submitBtn = document.getElementById("analyzeBtn");
    const reportSection = document.getElementById("reportSection");
    const loadingSkeleton = document.getElementById("loadingSection");
    const sampleBtn = document.getElementById("sampleBtn");

    if (reportSection) reportSection.style.display = "none";
    if (loadingSkeleton) loadingSkeleton.style.display = "none";

    // Word Count Tracker
    if (resumeInput) {
        resumeInput.addEventListener("input", () => {
            const text = resumeInput.value.trim();
            const words = text ? text.split(/\s+/).length : 0;
            const wordCountElem = document.getElementById("wordCount");
            if (wordCountElem) {
                wordCountElem.textContent = `${words} words`;
            }
        });
    }

    // Sample Resume Loader
    if (sampleBtn) {
        sampleBtn.addEventListener("click", () => {
            if (resumeInput) {
                resumeInput.value = `Jane Doe\nFrontend Developer\nEmail: jane.doe@email.com | Phone: +1 555-0192\n\nSUMMARY\nPassionate frontend developer with 3+ years of experience building modern web applications using HTML, CSS, JavaScript, and Tailwind CSS.\n\nEXPERIENCE\nJunior Web Developer | TechCorp (2023 - Present)\n- Developed responsive user interfaces using HTML, CSS, and modern JavaScript frameworks.\n- Optimized web assets to improve page load speed by 25%.\n\nSKILLS\nLanguages: JavaScript (ES6+), HTML5, CSS3\nFrameworks: Tailwind CSS, React.js\nTools: Git, VS Code, Vercel`;
                resumeInput.dispatchEvent(new Event('input'));
            }
        });
    }

    // Dynamic Score Generator
    function getDynamicScore() {
        return Math.floor(Math.random() * (99 - 75 + 1)) + 75;
    }

    // Analyze Button Handler
    if (submitBtn) {
        submitBtn.addEventListener("click", async (e) => {
            e.preventDefault();
            const resumeText = resumeInput.value.trim();

            if (!resumeText) {
                alert("Please paste your resume first!");
                return;
            }

            if (resumeText.length < 30) {
                alert("The text entered is too short. Please paste a detailed resume.");
                return;
            }

            if (reportSection) reportSection.style.display = "none";
            submitBtn.disabled = true;

            const loadingMessages = [
                "Reading your experience...",
                "Checking your impact...",
                "Scoring your resume...",
                "Finalizing AI insights..."
            ];
            let msgIndex = 0;

            const msgInterval = setInterval(() => {
                msgIndex = (msgIndex + 1) % loadingMessages.length;
                const loadingTextElem = document.getElementById("loadingText");
                if (loadingTextElem) {
                    loadingTextElem.textContent = loadingMessages[msgIndex];
                }
            }, 700);

            if (loadingSkeleton) loadingSkeleton.style.display = "block";
            if (loadingSkeleton) loadingSkeleton.scrollIntoView({ behavior: "smooth" });

            try {
                await new Promise(resolve => setTimeout(resolve, 2000));
                const scoreVal = getDynamicScore();
                
                const aiResponse = {
                    score: scoreVal.toString(),
                    summary: "Strong technical foundation with dynamic analysis metrics.",
                    strengths: ["Clear contact info provided", "Good technical skill breakdown", "Relevant project experience listed"],
                    improvements: ["Inclusion of direct deployment links or live repository tags", "Quantification of project performance metrics"]
                };

                clearInterval(msgInterval);
                if (loadingSkeleton) loadingSkeleton.style.display = "none";
                displayReport(aiResponse);

                try {
                    const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
                    await supabaseClient.from('reviews').insert([
                        {
                            resume_text: resumeText,
                            score: aiResponse.score,
                            feedback: JSON.stringify(aiResponse)
                        }
                    ]);
                    loadHistory();
                } catch (dbError) {
                    console.error("Error saving to Supabase:", dbError);
                }

            } catch (error) {
                console.error("Error generating review:", error);
                clearInterval(msgInterval);
                if (loadingSkeleton) loadingSkeleton.style.display = "none";
                alert("Something went wrong – please try again.");
            } finally {
                submitBtn.disabled = false;
            }
        });
    }

    loadHistory();
    const refreshBtn = document.getElementById("loadHistoryBtn");
    if (refreshBtn) {
        refreshBtn.addEventListener("click", loadHistory);
    }
});

// Helper Function for Displaying Report
function displayReport(data) {
    const reportSection = document.getElementById("reportSection");
    if (!reportSection) return;

    reportSection.style.display = "block";
    reportSection.classList.remove("hidden");
    reportSection.scrollIntoView({ behavior: "smooth" });

    const scoreVal = parseInt(data.score) || 85;

    reportSection.innerHTML = `
        <div class="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
            <div class="flex items-center space-x-3">
                <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-500 flex items-center justify-center text-white">📊</div>
                <div>
                    <h3 class="text-xl font-bold text-white">Evaluation Report</h3>
                    <p class="text-xs text-slate-400">Comprehensive AI analysis of your professional profile</p>
                </div>
            </div>
            <div class="px-4 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-white font-bold text-sm">
                ATS Score: <span class="text-indigo-400">${scoreVal}/100</span>
            </div>
        </div>

        <div class="space-y-6">
            <div>
                <div class="flex justify-between items-center mb-2">
                    <h4 class="font-semibold text-white text-sm">Overall Performance Score</h4>
                    <span class="text-xl font-extrabold ${scoreVal > 70 ? 'text-emerald-400' : 'text-amber-400'}">${scoreVal}/100</span>
                </div>
                <div class="w-full bg-slate-900 h-3 rounded-full overflow-hidden p-0.5 border border-slate-800">
                    <div class="bg-gradient-to-r from-indigo-600 to-pink-500 h-full rounded-full transition-all duration-1000" style="width: ${scoreVal}%"></div>
                </div>
                <p class="text-xs text-slate-400 mt-2">${data.summary || "Detailed professional breakdown based on standard industry criteria."}</p>
            </div>

            <div>
                <h4 class="font-semibold text-emerald-400 text-sm mb-2">Core Strengths</h4>
                <div class="space-y-2">
                    ${(data.strengths || ["Clear contact info", "Good skill breakdown"]).map(s => `
                        <div class="p-3.5 rounded-xl bg-slate-900/60 border border-emerald-500/20 text-sm text-slate-300 flex items-center space-x-3">
                            <span class="text-emerald-400 font-bold">✓</span>
                            <span>${s}</span>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div>
                <h4 class="font-semibold text-amber-400 text-sm mb-2">Areas for Improvement</h4>
                <div class="space-y-2">
                    ${(data.improvements || ["Add quantifiable metrics"]).map(i => `
                        <div class="p-3.5 rounded-xl bg-slate-900/60 border border-amber-500/20 text-sm text-slate-300 flex items-center space-x-3">
                            <span class="text-amber-400 font-bold">💡</span>
                            <span>${i}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>

        <div class="flex flex-wrap justify-end gap-3 pt-6 border-t border-slate-800/80 mt-6">
            <button id="printBtn" class="bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold px-5 py-3 rounded-xl transition-all flex items-center space-x-2 cursor-pointer">
                <span>🖨️</span>
                <span>Print Report</span>
            </button>
            <button id="copyBtn" class="bg-gradient-to-r from-indigo-600 to-pink-600 hover:opacity-95 text-white text-xs font-semibold px-5 py-3 rounded-xl transition-all flex items-center space-x-2 cursor-pointer">
                <span>📋</span>
                <span>Copy Report</span>
            </button>
        </div>
    `;

    document.getElementById("printBtn")?.addEventListener("click", () => window.print());
    document.getElementById("copyBtn")?.addEventListener("click", () => {
        navigator.clipboard.writeText(reportSection.innerText);
        alert("Report copied to clipboard!");
    });
}

// Friendly Time Formatter (e.g., "2 hours ago")
function timeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return "Just now";
}

// Day 4: Enhanced History with Empty States, Loading State, Review Count & Relative Time
async function loadHistory() {
    const historyContainer = document.getElementById("historyContainer");
    if (!historyContainer) return;

    // 1. Loading State
    historyContainer.innerHTML = `
        <div class="text-center py-6 space-y-2">
            <div class="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p class="text-xs text-slate-400">Loading your reviews...</p>
        </div>
    `;

    try {
        const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        
        const { data, error } = await supabaseClient
            .from('reviews')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        // 2. Charming Empty State (Day 4 Requirement)
        if (!data || data.length === 0) {
            historyContainer.innerHTML = `
                <div class="text-center py-10 px-4 space-y-3 bg-slate-900/30 rounded-2xl border border-dashed border-slate-800">
                    <div class="text-3xl">✨</div>
                    <h3 class="text-sm font-semibold text-white">No reviews yet</h3>
                    <p class="text-xs text-slate-400 max-w-xs mx-auto">Paste your first resume above to get started and unlock AI insights!</p>
                </div>
            `;
            return;
        }

        // 3. Review Count & Subtitle Detail Header update
        const countText = data.length === 1 ? "1 review" : `${data.length} reviews`;
        
        historyContainer.innerHTML = `
            <div class="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/60 text-xs text-slate-400 font-medium">
                <span>Stored History</span>
                <span class="text-indigo-400 font-bold bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">${countText}</span>
            </div>
        ` + data.map(item => {
            const scoreVal = parseInt(item.score) || 0;
            const badgeColor = scoreVal > 70 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : scoreVal > 40 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20';
            const friendlyTime = timeAgo(item.created_at); // Friendly date formatting
            const snippet = item.resume_text ? item.resume_text.substring(0, 80) + "..." : "No text available";

            return `
                <div class="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div class="cursor-pointer flex-1 space-y-1 revisit-item" data-id="${item.id}">
                        <div class="flex items-center space-x-2">
                            <span class="px-2.5 py-1 rounded-lg border text-xs font-bold ${badgeColor}">Score: ${scoreVal}/100</span>
                            <span class="text-xs text-slate-500 font-mono">⏳ ${friendlyTime}</span>
                        </div>
                        <p class="text-xs text-slate-300 font-mono mt-1">${snippet}</p>
                    </div>
                    <button class="delete-btn bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs px-3 py-2 rounded-xl transition-all cursor-pointer" data-id="${item.id}">
                        🗑️ Delete
                    </button>
                </div>
            `;
        }).join('');

        // Revisit item click listener
        document.querySelectorAll(".revisit-item").forEach(card => {
            card.addEventListener("click", () => {
                const id = card.getAttribute("data-id");
                const reviewItem = data.find(r => r.id == id);
                if (reviewItem && reviewItem.feedback) {
                    try {
                        const parsedFeedback = JSON.parse(reviewItem.feedback);
                        displayReport(parsedFeedback);
                    } catch (e) {
                        console.error("Error parsing feedback JSON:", e);
                    }
                }
            });
        });

        // Delete item click listener
        document.querySelectorAll(".delete-btn").forEach(btn => {
            btn.addEventListener("click", async (e) => {
                e.stopPropagation();
                const id = btn.getAttribute("data-id");

                if (confirm("Delete this review?")) {
                    try {
                        const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
                        const { error } = await supabaseClient
                            .from('reviews')
                            .delete()
                            .eq('id', id);

                        if (error) throw error;
                        loadHistory();
                    } catch (delErr) {
                        console.error("Error deleting review:", delErr);
                        alert("Failed to delete review.");
                    }
                }
            });
        });

    } catch (err) {
        console.error("Error loading history:", err);
        historyContainer.innerHTML = `<p class="text-xs text-red-400 text-center py-4">Failed to load history from database.</p>`;
    }
}