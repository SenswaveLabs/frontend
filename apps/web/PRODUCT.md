# Senswave Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Senswave serves people who build and operate DIY smart-home devices. The primary user needs to connect device infrastructure, organize devices into homes and rooms, observe live state, and execute supported operations. Owners and managers also administer sharing and permissions; display-only members need a clear read-only experience.

## Product Purpose

Senswave provides one predictable place to configure and operate DIY smart-home systems. Success means that a user can understand the current state of a home, find a device or data source quickly, complete a permitted action confidently, and recover from connection or configuration problems without needing backend knowledge.

## Positioning

Senswave connects user-defined devices, MQTT-backed data sources and operations, and a Home/Room overview in one permission-aware product interface.

## Operating Context

Users move between overview and detail work: selecting a current home, organizing rooms and devices, checking live connectivity, configuring MQTT data sources and subscriptions, inspecting sessions and logs, defining device operations and widgets, and managing access. The product is used on desktop for configuration-heavy work and on mobile for monitoring and routine control, in both light and dark environments.

## Capabilities and Constraints

- Authentication includes sign-in, registration, email confirmation, and required legal consents.
- The protected product includes homes, rooms, devices, data sources, subscriptions, sessions, operations, widget definitions, settings, live updates, and sharing.
- Device dashboards, grids, and widget runtime are withdrawn from the web while #27 is on hold. The Home/Room overview, tile values, presence, and tile controls remain available; saved backend/Mobile configurations are preserved.
- Existing routes, English product copy, backend DTOs, Zod schemas, API request and response shapes, permission behavior, and data-fetching patterns are contractual and must remain compatible.
- Home access distinguishes owner, manager, and display/member responsibilities; device sharing additionally supports action access. The backend remains the authorization boundary.
- `apps/web` and `apps/landing` are independent applications. Shared primitives may live in `packages/ui`, while product-specific compositions remain in `apps/web`.

## Brand Commitments

The product name is Senswave. Product language is direct, calm, and operational. Yellow identifies the clearest primary action; teal communicates active, connected, or selected state. Status meaning must never depend on color alone.

## Evidence on Hand

The repository contains the working product application, API schemas, permission-aware UI, existing loading and error handling, live-update behavior, and Vitest coverage for core schemas and live-update logic. It does not contain approved testimonials, commercial benchmarks, or marketing claims; future product UI work must not invent them.

## Product Principles

1. Make the current state and next permitted action obvious.
2. Prefer predictable operational patterns over decorative presentation.
3. Adapt information density to the task and viewport without hiding essential controls.
4. Preserve user trust through explicit status, pending, error, empty, and read-only states.
5. Keep domain contracts and permissions stable while improving presentation and ergonomics.

## Accessibility & Inclusion

The product targets WCAG 2.2 AA. Every workflow must support keyboard navigation, visible focus, accessible names and labels, semantic controls, reduced motion, sufficient contrast, and touch targets appropriate for mobile use.
