// One rate per curated excerpt. Escalate missing scope and known ambiguous phrasing.
export function check(text, limits) {
  const review = (reason) => ({ status: "review", reason });
  if (typeof text !== "string") return review("Missing excerpt.");
  const plans = [
    ...new Set(
      (text.match(/\b(Pro|Enterprise)\b/gi) || []).map((p) => p.toLowerCase()),
    ),
  ];
  if (plans.length !== 1)
    return review(
      "Which plan does this refer to? Confirm the audience before suggesting a limit.",
    );
  const plan = plans[0] === "pro" ? "Pro" : "Enterprise";
  const limit = limits?.[plan];
  if (!Number.isSafeInteger(limit) || limit <= 0)
    return review("The release has no usable limit for this plan.");
  const rates = [
    ...text.matchAll(
      /(?<![\w.,+-])(\d{1,3}(?:,\d{3})+|\d+)\s+(?:API\s+)?requests\s+per\s+minute\b/gi,
    ),
  ];
  if (
    rates.length !== 1 ||
    /\b(no|not|less|more|over|under|minimum|at least|burst|except|formerly|previously|unlimited)\b/i.test(
      text,
    ) ||
    (text.match(/\d[\d,]*/g) || []).length !== 1
  )
    return review(
      "Confirm the rate, timeframe and wording before changing this claim.",
    );
  const from = rates[0][1],
    index = rates[0].index;
  if (
    !Number.isSafeInteger(Number(from.replaceAll(",", ""))) ||
    /^0/.test(from)
  )
    return review("Check the number format.");
  const to = limit.toLocaleString("en-US");
  const status = Number(from.replaceAll(",", "")) === limit ? "pass" : "fail";
  return {
    status,
    plan,
    from,
    to,
    index,
    suggestion:
      status === "fail"
        ? text.slice(0, index) + to + text.slice(index + from.length)
        : null,
  };
}
