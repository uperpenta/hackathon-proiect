# API Guide

Base URL: `http://localhost:3001`

All protected endpoints require:
```
Authorization: Bearer <session_token>
```
The session token is obtained after Google OAuth login and can be read from the `session` table (`token` column) or from the `better-auth.session_token` browser cookie.

---

## Auth

### GET /api/auth/get-session
Returns the current session for the authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Response 200**
```json
{
  "user": {
    "id": "abc123",
    "email": "user@gmail.com",
    "name": "John Doe",
    "image": "https://..."
  },
  "session": {
    "id": "sess_xyz",
    "expiresAt": "2026-03-28T12:00:00.000Z"
  }
}
```

**Response 401**
```json
null
```

---

## Admin — Club Management

> All `/admin/*` endpoints require auth. Club-specific routes (`/:clubId/...`) require the authenticated user to be the club owner.

---

### POST /admin/clubs
Creates a new club. The authenticated user automatically becomes the owner.

**Request body**
```json
{
  "name": "Padel Arena",
  "city": "Bucharest",
  "address": "Str. Exemplu 10",
  "description": "Best padel club in town",
  "latitude": "44.4268",
  "longitude": "26.1025",
  "basePricePerHour": "80"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| name | string | yes | |
| city | string | yes | |
| address | string | yes | |
| description | string | no | |
| latitude | string (decimal) | no | Used for map display |
| longitude | string (decimal) | no | Used for map display |
| basePricePerHour | string (decimal) | yes | Default price per hour in RON |

**Response 201**
```json
{
  "id": 1,
  "ownerId": "abc123",
  "name": "Padel Arena",
  "city": "Bucharest",
  "address": "Str. Exemplu 10",
  "description": "Best padel club in town",
  "latitude": "44.4268000",
  "longitude": "26.1025000",
  "basePricePerHour": "80.00"
}
```

**Response 400**
```json
{ "error": "name, city, address, basePricePerHour are required" }
```

---

### GET /admin/clubs
Returns all clubs owned by the authenticated user, including courts and pricing rules.

**Response 200**
```json
[
  {
    "id": 1,
    "name": "Padel Arena",
    "city": "Bucharest",
    "address": "Str. Exemplu 10",
    "basePricePerHour": "80.00",
    "courts": [
      { "id": 1, "clubId": 1, "indoor": false }
    ],
    "pricingRules": [
      {
        "id": 1,
        "clubId": 1,
        "dayOfTheWeek": 6,
        "startHour": 10,
        "endHour": 20,
        "pricePerHour": "100.00"
      }
    ]
  }
]
```

---

### POST /admin/clubs/:clubId/courts
Adds a court to a club.

**Request body**
```json
{
  "indoor": false
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| indoor | boolean | no | Defaults to `false` |

**Response 201**
```json
{
  "id": 1,
  "clubId": 1,
  "indoor": false
}
```

**Response 403**
```json
{ "error": "Not authorized for this club" }
```

---

### POST /admin/clubs/:clubId/pricing-rules
Adds a time-based pricing rule that overrides `basePricePerHour` for a specific day/time window.

**Request body**
```json
{
  "dayOfTheWeek": 6,
  "startHour": 10,
  "endHour": 20,
  "pricePerHour": "100"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| dayOfTheWeek | integer | yes | 0 = Sunday, 1 = Monday … 6 = Saturday |
| startHour | integer | yes | 0–23 |
| endHour | integer | yes | 1–24, must be > startHour |
| pricePerHour | string (decimal) | yes | Price in RON for this window |

**Response 201**
```json
{
  "id": 1,
  "clubId": 1,
  "dayOfTheWeek": 6,
  "startHour": 10,
  "endHour": 20,
  "pricePerHour": "100.00"
}
```

**Response 400**
```json
{ "error": "dayOfTheWeek, startHour, endHour, pricePerHour are required" }
```

---

### GET /admin/clubs/:clubId/stats
Returns booking and revenue stats for a club.

**Response 200**
```json
{
  "courts": 3,
  "bookingsToday": 5,
  "revenueToday": "400.00"
}
```

---

## Clubs — Public

### GET /clubs/map
Returns all clubs with location data for map display. No auth required.

**Response 200**
```json
[
  {
    "id": 1,
    "name": "Padel Arena",
    "city": "Bucharest",
    "latitude": "44.4268000",
    "longitude": "26.1025000"
  }
]
```

---

## Payments

### GET /payments/calculate-price
Calculates the total price for a booking without creating anything. Use this to show the price preview before checkout.

**Query params**

| Param | Type | Required |
|---|---|---|
| courtId | number | yes |
| date | string (YYYY-MM-DD) | yes |
| startHour | number | yes |
| endHour | number | yes |

**Example**
```
GET /payments/calculate-price?courtId=1&date=2026-03-25&startHour=10&endHour=12
```

**Response 200**
```json
{
  "totalPrice": 160,
  "currency": "RON"
}
```
> Price is calculated hour by hour. If a pricing rule exists for that day/hour, it overrides `basePricePerHour`.

**Response 400**
```json
{ "message": "courtId, date, startHour, endHour are required" }
```

**Response 404**
```json
{ "message": "Court not found" }
```

---

### POST /payments/create-intent
Creates a booking and initiates payment. Behavior differs by `paymentMethod` and `paymentMode`.

**Request body**
```json
{
  "courtId": 1,
  "bookingDate": "2026-03-25",
  "startHour": 10,
  "endHour": 12,
  "paymentMode": "full",
  "paymentMethod": "card"
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| courtId | number | yes | |
| bookingDate | string (YYYY-MM-DD) | yes | |
| startHour | number | yes | 0–23 |
| endHour | number | yes | 1–24, must be > startHour |
| paymentMode | `"full"` \| `"split"` | no | Defaults to `"full"` |
| paymentMethod | `"card"` \| `"cash"` | no | Defaults to `"card"`. Split requires card. |

> Court slots are locked immediately on creation. A `409` means the slot is already taken.

---

#### Case 1 — Cash (`paymentMethod: "cash"`)
Booking is instantly confirmed. No Stripe involved. Player pays at the club.

**Response 201**
```json
{
  "bookingId": 1,
  "totalPrice": 160,
  "paymentMethod": "cash",
  "message": "Booking confirmed. Pay at the club."
}
```

---

#### Case 2 — Full card (`paymentMode: "full"`, `paymentMethod: "card"`)
Returns a Stripe `clientSecret`. Use it with Stripe.js / React Stripe Elements to collect card details on the frontend. Payment status starts as `pending` and moves to `paid` once Stripe confirms via webhook.

**Response 201**
```json
{
  "clientSecret": "pi_3abc_secret_xyz",
  "bookingId": 1,
  "totalPrice": 160,
  "currency": "RON"
}
```

---

#### Case 3 — Split card (`paymentMode: "split"`, `paymentMethod: "card"`)
Fixed 4-player split. Each player pays `totalPrice / 4`. Returns a `joinCode` to share with friends.

**Response 201**
```json
{
  "clientSecret": "pi_3abc_secret_xyz",
  "bookingId": 1,
  "joinCode": "A3F9C2B1",
  "shareAmount": 40,
  "totalPrice": 160,
  "currency": "RON",
  "spotsLeft": 3
}
```

---

**Error responses (all cases)**

| Status | Body | Reason |
|---|---|---|
| 400 | `{ "message": "courtId, bookingDate, startHour, endHour are required" }` | Missing fields |
| 400 | `{ "message": "startHour must be before endHour" }` | Invalid time range |
| 400 | `{ "message": "Split payment requires card" }` | Cash + split combo |
| 404 | `{ "message": "Court not found" }` | Bad courtId |
| 409 | `{ "message": "Court is not available for the selected time" }` | Slot already booked |

---

### POST /payments/join/:code
Joins an existing split booking using the `joinCode`. Each joiner gets their own `clientSecret` to pay their share.

**URL param:** `:code` — the `joinCode` returned when the organizer created the split booking.

**No request body.**

**Response 200**
```json
{
  "clientSecret": "pi_3def_secret_abc",
  "bookingId": 1,
  "shareAmount": 40,
  "currency": "RON",
  "spotsLeft": 2
}
```

| Status | Body | Reason |
|---|---|---|
| 404 | `{ "message": "Invalid join code" }` | Code doesn't exist |
| 400 | `{ "message": "This booking does not use split payment" }` | Wrong booking type |
| 409 | `{ "message": "This booking is already full" }` | 4 players already joined |
| 409 | `{ "message": "You have already joined this booking" }` | Duplicate join |

---

## Bookings

### GET /bookings/my
Returns all bookings created by the authenticated user.

**Response 200**
```json
[
  {
    "id": 1,
    "courtId": 1,
    "createdByUserId": "abc123",
    "bookingDate": "2026-03-25",
    "startTime": "10:00:00",
    "endTime": "12:00:00",
    "status": "confirmed",
    "paymentMode": "full",
    "totalPrice": "160.00",
    "joinCode": null,
    "createdAt": "2026-03-21T14:00:00.000Z",
    "court": {
      "id": 1,
      "indoor": false,
      "club": {
        "id": 1,
        "name": "Padel Arena",
        "city": "Bucharest",
        "address": "Str. Exemplu 10"
      }
    },
    "players": []
  }
]
```
> `players` is only populated for `paymentMode: "split"` bookings.
> `status` is either `"confirmed"` or `"cancelled"`.

---

### GET /bookings/:bookingId
Returns full detail for a single booking including all players and their payment statuses.

**Response 200**
```json
{
  "id": 1,
  "courtId": 1,
  "createdByUserId": "abc123",
  "bookingDate": "2026-03-25",
  "startTime": "10:00:00",
  "endTime": "12:00:00",
  "status": "confirmed",
  "paymentMode": "split",
  "totalPrice": "160.00",
  "joinCode": "A3F9C2B1",
  "createdAt": "2026-03-21T14:00:00.000Z",
  "court": {
    "id": 1,
    "indoor": false,
    "club": {
      "id": 1,
      "name": "Padel Arena",
      "city": "Bucharest",
      "address": "Str. Exemplu 10"
    }
  },
  "players": [
    {
      "userId": "abc123",
      "paymentStatus": "paid",
      "amount": "40.00",
      "paidAt": "2026-03-21T14:05:00.000Z"
    },
    {
      "userId": "def456",
      "paymentStatus": "pending",
      "amount": "40.00",
      "paidAt": null
    }
  ]
}
```

> `players[].paymentStatus` — `"pending"` | `"paid"` | `"failed"` | `"refunded"`

**Response 404**
```json
{ "message": "Booking not found" }
```

---

### POST /bookings/:bookingId/cancel
Cancels a booking. Only the organizer (creator) can cancel. Frees all court slots.

**No request body.**

**Response 200**
```json
{ "message": "Booking cancelled" }
```

| Status | Body | Reason |
|---|---|---|
| 403 | `{ "message": "Only the organizer can cancel this booking" }` | Not the creator |
| 409 | `{ "message": "Booking is already cancelled" }` | Already cancelled |
| 404 | `{ "message": "Booking not found" }` | Bad bookingId |

---

### POST /bookings/:bookingId/leave
Removes the authenticated user from a split booking. Cannot be used by the organizer (use cancel instead).

**No request body.**

**Response 200**
```json
{ "message": "You have left the booking" }
```

| Status | Body | Reason |
|---|---|---|
| 400 | `{ "message": "Organizer cannot leave — cancel the booking instead" }` | Creator tried to leave |
| 400 | `{ "message": "Only split bookings can be left" }` | Full booking |
| 404 | `{ "message": "You are not part of this booking" }` | User not a player |
| 404 | `{ "message": "Booking not found" }` | Bad bookingId |

---

## Enums Reference

| Enum | Values |
|---|---|
| `paymentMode` | `"full"` `"split"` |
| `paymentMethod` | `"card"` `"cash"` |
| `paymentStatus` | `"pending"` `"paid"` `"failed"` `"refunded"` |
| `bookingStatus` | `"confirmed"` `"cancelled"` |
| `dayOfTheWeek` | `0` Sun `1` Mon `2` Tue `3` Wed `4` Thu `5` Fri `6` Sat |

---

## Stripe Integration Notes

For `paymentMethod: "card"`, the server returns a `clientSecret`. The frontend must use **Stripe.js** to complete the payment:

```ts
import { loadStripe } from "@stripe/stripe-js";

const stripe = await loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);
const { error } = await stripe.confirmCardPayment(clientSecret, {
  payment_method: {
    card: cardElement, // from Stripe Elements
  },
});
```

Payment confirmation is asynchronous — the booking's payment status updates to `"paid"` only after Stripe fires the webhook to `POST /payments/webhook`. Do not optimistically mark as paid on the frontend.
