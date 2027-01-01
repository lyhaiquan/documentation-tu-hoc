import http from "k6/http";
export const options = {
  scenarios: { a: { executor: "constant-arrival-rate", rate: 30, timeUnit: "1s", duration: "3m", preAllocatedVUs: 100 } },
};
export default function () { http.get("http://cap:8080/"); }