type JobData = {
  position: string
  company: string
  jobUrl: string
  jobDescription: string
  jobLocation: string
  jobMode: string | undefined
  jobType: string | undefined
}

const WORK_MODES = new Set(["remote", "hybrid", "on-site", "onsite"])
const JOB_TYPES = new Set(["full-time", "part-time", "internship", "contract"])

export function extractJobData(): JobData | null {
  const parts = document.title.split(" | ")
  const position = parts[0]?.trim() ?? ""
  const company = parts[1]?.trim() ?? ""

  const jobDescription =
    document
      .querySelector('[data-testid="expandable-text-box"]')
      ?.textContent?.trim() ?? ""

  const jobLocation =
    Array.from(document.querySelectorAll("p"))
      .find(
        (p) => p.textContent?.includes("·") && p.textContent?.includes("ago"),
      )
      ?.textContent?.split("·")[0]
      .trim() ?? ""

  const allText = Array.from(document.querySelectorAll("a, span, button")).map(
    (el) => el.textContent?.trim().toLowerCase() ?? "",
  )

  const jobMode = allText.find((t) => WORK_MODES.has(t)) ?? ""
  const jobType = allText.find((t) => JOB_TYPES.has(t)) ?? ""

  if (!position || !company || !jobDescription) return null

  return {
    position,
    company,
    jobUrl: `${new URL(window.location.href).origin}${new URL(window.location.href).pathname}`,
    jobDescription,
    jobLocation,
    jobMode: jobMode || undefined,
    jobType: jobType || undefined,
  }
}

export async function captureAndStore(): Promise<void> {
  const isFullPage = /\/jobs\/view\/\d+/.test(window.location.pathname)

  if (!isFullPage) {
    await chrome.storage.local.set({ isFullPage: false })
    return
  }
  await chrome.storage.local.set({ isFullPage: true })
  const jobData = extractJobData()
  if (!jobData) return
  await chrome.storage.local.set({ currentJob: jobData })
  console.log("ApplyBuddy: Job captured", jobData)
}

let lastUrl = location.href
const observer = new MutationObserver(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href
    setTimeout(() => captureAndStore(), 2000)
  }
})
observer.observe(document.body, { subtree: true, childList: true })

setTimeout(() => captureAndStore(), 2000)
