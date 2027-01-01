import http from "k6/http";

export const options = {
  summaryTrendStats: ["med", "p(99)"],
  scenarios: { s: { executor: "constant-arrival-rate", rate: Number(__ENV.RATE),
    timeUnit: "1s", duration: __ENV.DUR, preAllocatedVUs: 300 } },
};

export default function () { http.get(__ENV.URL); }
