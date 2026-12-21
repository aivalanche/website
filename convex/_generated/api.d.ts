/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as clicks from "../clicks.js";
import type * as companyMatch from "../companyMatch.js";
import type * as contact from "../contact.js";
import type * as crons from "../crons.js";
import type * as demoRequests from "../demoRequests.js";
import type * as emails from "../emails.js";
import type * as evaluations from "../evaluations.js";
import type * as guard from "../guard.js";
import type * as rateLimits from "../rateLimits.js";
import type * as visitors from "../visitors.js";
import type * as waitlist from "../waitlist.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  clicks: typeof clicks;
  companyMatch: typeof companyMatch;
  contact: typeof contact;
  crons: typeof crons;
  demoRequests: typeof demoRequests;
  emails: typeof emails;
  evaluations: typeof evaluations;
  guard: typeof guard;
  rateLimits: typeof rateLimits;
  visitors: typeof visitors;
  waitlist: typeof waitlist;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
