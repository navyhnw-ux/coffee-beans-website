import { StrictMode } from "react";
import { render, fireEvent, screen, waitFor } from "@testing-library/react";
import { SiteEditor } from "@/app/cms/site-editor";
import { adminDestination } from "@/lib/admin-destination";

const response = (status: number, data: object = {}) => ({
  status, ok: status === 200, json: async () => data,
});
const originalFetch = global.fetch;
afterEach(() => { global.fetch = originalFetch; });

it("permits local admin paths only", () => {
  expect(adminDestination("/admin/products/coffee-1")).toBe("/admin/products/coffee-1");
  for (const path of ["//unrelated.invalid", "/admin/login", "/admin/../cms", "/admin/%2f", "javascript:void(0)"]) {
    expect(adminDestination(path)).toBe("/admin");
  }
});

it("deduplicates the initial session read and overlapping login submissions", async () => {
  const fetcher = jest.fn()
    .mockResolvedValueOnce(response(401))
    .mockResolvedValueOnce(response(200))
    .mockResolvedValueOnce(response(401));
  global.fetch = fetcher;
  render(<StrictMode><SiteEditor /></StrictMode>);
  const form = (await screen.findByRole("button", { name: "登录官网 CMS" })).closest("form")!;
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect(await screen.findByRole("alert")).toHaveTextContent("Cookie");
  expect(fetcher.mock.calls.map(([url]) => url)).toEqual(["/api/cms", "/api/cms/auth", "/api/cms"]);
});

it("clears stale privileges when an authenticated mutation returns 401", async () => {
  global.fetch = jest.fn().mockResolvedValueOnce(response(200, {
    editor: { email: "test@example.invalid", role: "publisher" },
    state: { version: 1 }, draft: null, audit: [],
  })).mockResolvedValueOnce(response(401));
  render(<SiteEditor />);
  const save = await screen.findByRole("button", { name: "保存草稿" });
  fireEvent.submit(save.closest("form")!);
  await waitFor(() => expect(screen.queryByText(/发布人员/)).toBeNull());
  expect(screen.getByRole("alert")).toHaveTextContent("会话已失效");
  expect(screen.getByRole("button", { name: "登录官网 CMS" })).toBeEnabled();
});
