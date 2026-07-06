"""
SkyMind AI — Database Seeder.

Generates realistic airline data modelled after Qatar Airways operations.
Run with:  python -m scripts.seed_data

Features:
- 6 demo user accounts (all roles)
- 50+ flights with real routes out of DOH
- 30+ aircraft with Qatar Airways-style registrations
- 200+ passengers with diverse nationalities
- 100+ crew members (pilots + cabin crew)
- 300+ bookings across fare classes
- 200+ baggage records
- Weather data for major airports
- 100+ customer feedback entries
- 50+ maintenance records
- Proper indexes on all collections
"""

from __future__ import annotations

import asyncio
import random
import sys
from datetime import datetime, timedelta, timezone
from typing import Any

from bson import ObjectId
from faker import Faker
from pymongo import AsyncMongoClient

# Ensure the backend directory is on the path when running as a module
sys.path.insert(0, ".")

from app.core.config import settings
from app.core.security import hash_password

# ── Faker setup ──────────────────────────────────────────────────────────
fake = Faker(["en_US", "en_GB", "ar_SA", "hi_IN", "ja_JP", "de_DE", "fr_FR", "zh_CN", "ko_KR", "fil_PH"])
random.seed(42)
Faker.seed(42)

# ── Constants ────────────────────────────────────────────────────────────

DEMO_PASSWORD = hash_password("demo123")
NOW = datetime.now(timezone.utc)

# Qatar Airways style routes from Doha (DOH)
ROUTES: list[dict[str, str]] = [
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "DEL", "arr_name": "Indira Gandhi International Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "LHR", "arr_name": "London Heathrow Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "JFK", "arr_name": "John F. Kennedy International Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "SIN", "arr_name": "Singapore Changi Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "CDG", "arr_name": "Charles de Gaulle Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "DXB", "arr_name": "Dubai International Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "BOM", "arr_name": "Chhatrapati Shivaji Maharaj International Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "NRT", "arr_name": "Narita International Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "SYD", "arr_name": "Sydney Kingsford Smith Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "FRA", "arr_name": "Frankfurt Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "IST", "arr_name": "Istanbul Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "KUL", "arr_name": "Kuala Lumpur International Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "BKK", "arr_name": "Suvarnabhumi Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "MNL", "arr_name": "Ninoy Aquino International Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "CGK", "arr_name": "Soekarno-Hatta International Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "ICN", "arr_name": "Incheon International Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "PEK", "arr_name": "Beijing Capital International Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "LAX", "arr_name": "Los Angeles International Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "ORD", "arr_name": "O'Hare International Airport"},
    {"dep": "DOH", "dep_name": "Hamad International Airport", "arr": "MIA", "arr_name": "Miami International Airport"},
]

# Return routes (same destinations back to DOH)
RETURN_ROUTES: list[dict[str, str]] = [
    {"dep": r["arr"], "dep_name": r["arr_name"], "arr": r["dep"], "arr_name": r["dep_name"]}
    for r in ROUTES
]

ALL_ROUTES = ROUTES + RETURN_ROUTES

FLIGHT_NUMBERS_OUT = [
    "QR101", "QR702", "QR701", "QR944", "QR039",
    "QR077", "QR556", "QR806", "QR908", "QR069",
    "QR239", "QR848", "QR836", "QR652", "QR950",
    "QR858", "QR874", "QR739", "QR726", "QR778",
]

FLIGHT_NUMBERS_RETURN = [
    "QR102", "QR703", "QR700", "QR945", "QR040",
    "QR078", "QR557", "QR807", "QR909", "QR070",
    "QR240", "QR849", "QR837", "QR653", "QR951",
    "QR859", "QR875", "QR740", "QR727", "QR779",
]

ALL_FLIGHT_NUMBERS = FLIGHT_NUMBERS_OUT + FLIGHT_NUMBERS_RETURN

AIRCRAFT_TYPES = [
    {"type": "A350-900", "capacity": 283, "range_nm": 8100},
    {"type": "A380-800", "capacity": 517, "range_nm": 8200},
    {"type": "B777-300ER", "capacity": 358, "range_nm": 7370},
    {"type": "B787-9", "capacity": 254, "range_nm": 7635},
    {"type": "A320neo", "capacity": 150, "range_nm": 3500},
]

STATUSES = ["scheduled", "boarding", "departed", "in_flight", "landed", "cancelled", "delayed"]
STATUS_WEIGHTS = [25, 8, 10, 15, 25, 5, 12]  # realistic distribution

DELAY_REASONS = [
    "Adverse weather conditions",
    "Technical inspection required",
    "Crew scheduling adjustment",
    "Air traffic congestion",
    "Late arrival of inbound aircraft",
    "Security screening delay",
    "Runway maintenance",
    "De-icing operations",
    "Passenger medical emergency",
    "Fueling delay",
]

TERMINALS = ["1", "2"]
GATES_DOH = [f"{t}{n}" for t in "ABCDE" for n in range(1, 16)]

LOYALTY_TIERS = ["Bronze", "Silver", "Gold", "Platinum"]
LOYALTY_WEIGHTS = [40, 30, 20, 10]

CABIN_CLASSES = ["economy", "business", "first"]
CABIN_WEIGHTS = [70, 22, 8]

CREW_POSITIONS_PILOT = ["Captain", "First Officer", "Second Officer"]
CREW_POSITIONS_CABIN = [
    "Cabin Manager", "Senior Cabin Crew", "Cabin Crew",
    "Purser", "Flight Attendant",
]

FEEDBACK_TOPICS = ["service", "baggage", "delay", "food", "comfort", "entertainment", "cleanliness", "boarding"]

POSITIVE_REVIEWS = [
    "Excellent service from start to finish. The crew was incredibly attentive and professional.",
    "Best business class I've ever experienced. The Qsuite is absolutely phenomenal.",
    "Very smooth flight. Food quality was outstanding, especially the Arabic mezze selection.",
    "The in-flight entertainment system is world-class. Great movie and music selection.",
    "Seamless check-in and boarding process. Will definitely fly again.",
    "Comfortable seats with plenty of legroom even in economy. Great value.",
    "The crew went above and beyond when I needed assistance with my connecting flight.",
    "Incredible attention to detail. The amenity kit and bedding were luxurious.",
    "On-time departure and arrival. Very reliable airline.",
    "The lounge at Hamad International is absolutely stunning. Five-star experience.",
]

NEUTRAL_REVIEWS = [
    "Decent flight overall. Nothing exceptional but nothing to complain about either.",
    "Flight was okay. Seat was a bit cramped but the food made up for it.",
    "Average experience. The entertainment system had some glitches.",
    "The flight was on time which is always appreciated. Service was standard.",
    "Food options could be better for vegetarian passengers.",
    "The Wi-Fi was slow but available. Seat comfort was acceptable.",
    "A fairly standard long-haul experience. Crew was polite but busy.",
]

NEGATIVE_REVIEWS = [
    "Flight was delayed by 3 hours with minimal communication from staff.",
    "My luggage was lost and it took 4 days to receive it. Very frustrating experience.",
    "The seat was broken and could not recline. Maintenance needs improvement.",
    "Poor food quality on this particular flight. Very disappointed.",
    "Long wait times for the lavatory. Not enough facilities for the number of passengers.",
    "Entertainment system was not working for my entire row. No resolution provided.",
    "Rude ground staff at check-in counter. Air crew was better though.",
]

MAINTENANCE_TYPES = ["scheduled", "unscheduled", "inspection", "overhaul", "component_replacement"]
MAINTENANCE_PRIORITIES = ["low", "medium", "high", "critical"]
MAINTENANCE_STATUSES = ["open", "in_progress", "completed", "deferred"]

MAINTENANCE_DESCRIPTIONS = [
    "Routine A-check inspection",
    "Engine oil analysis and filter replacement",
    "Landing gear hydraulic system check",
    "Avionics software update",
    "Cabin pressure system inspection",
    "Wing flap actuator replacement",
    "APU maintenance and testing",
    "Fuel system integrity check",
    "Tire replacement and brake inspection",
    "Emergency exit light replacement",
    "Oxygen system inspection",
    "Flight control surface inspection",
    "Windshield inspection and seal check",
    "Air conditioning pack overhaul",
    "Navigation system calibration",
]

BAGGAGE_STATUSES = ["checked_in", "loaded", "in_transit", "delivered", "delayed", "lost", "found"]
BAGGAGE_WEIGHTS = [5, 10, 10, 60, 8, 4, 3]

WEATHER_CONDITIONS = [
    "Clear", "Partly Cloudy", "Cloudy", "Overcast",
    "Light Rain", "Heavy Rain", "Thunderstorm",
    "Haze", "Fog", "Sandstorm", "Hot and Humid",
]

WEATHER_AIRPORTS = [
    {"code": "DOH", "name": "Doha", "base_temp": 42, "temp_var": 8},
    {"code": "DEL", "name": "Delhi", "base_temp": 38, "temp_var": 10},
    {"code": "LHR", "name": "London", "base_temp": 18, "temp_var": 8},
    {"code": "JFK", "name": "New York", "base_temp": 25, "temp_var": 10},
    {"code": "SIN", "name": "Singapore", "base_temp": 31, "temp_var": 4},
    {"code": "CDG", "name": "Paris", "base_temp": 20, "temp_var": 8},
    {"code": "DXB", "name": "Dubai", "base_temp": 40, "temp_var": 8},
    {"code": "NRT", "name": "Tokyo", "base_temp": 26, "temp_var": 10},
    {"code": "SYD", "name": "Sydney", "base_temp": 14, "temp_var": 8},
    {"code": "FRA", "name": "Frankfurt", "base_temp": 22, "temp_var": 8},
    {"code": "IST", "name": "Istanbul", "base_temp": 28, "temp_var": 8},
    {"code": "KUL", "name": "Kuala Lumpur", "base_temp": 32, "temp_var": 4},
    {"code": "BKK", "name": "Bangkok", "base_temp": 33, "temp_var": 5},
    {"code": "ICN", "name": "Seoul", "base_temp": 25, "temp_var": 12},
    {"code": "LAX", "name": "Los Angeles", "base_temp": 24, "temp_var": 6},
]


# ═══════════════════════════════════════════════════════════════════════════
# DATA GENERATORS
# ═══════════════════════════════════════════════════════════════════════════

def generate_users() -> list[dict[str, Any]]:
    """Create 6 demo user accounts covering all roles."""
    users = [
        {
            "_id": ObjectId(),
            "email": "admin@skymind.ai",
            "hashed_password": DEMO_PASSWORD,
            "full_name": "Khalid Al-Thani",
            "role": "admin",
            "avatar_url": None,
            "is_active": True,
            "preferences": {"theme": "dark", "language": "en", "notifications": True},
            "created_at": NOW - timedelta(days=365),
            "updated_at": NOW,
        },
        {
            "_id": ObjectId(),
            "email": "ops@skymind.ai",
            "hashed_password": DEMO_PASSWORD,
            "full_name": "Fatima Al-Mansouri",
            "role": "operations_manager",
            "avatar_url": None,
            "is_active": True,
            "preferences": {"theme": "light", "language": "en", "notifications": True},
            "created_at": NOW - timedelta(days=300),
            "updated_at": NOW,
        },
        {
            "_id": ObjectId(),
            "email": "analyst@skymind.ai",
            "hashed_password": DEMO_PASSWORD,
            "full_name": "Rajesh Kumar",
            "role": "data_analyst",
            "avatar_url": None,
            "is_active": True,
            "preferences": {"theme": "dark", "language": "en", "notifications": True},
            "created_at": NOW - timedelta(days=250),
            "updated_at": NOW,
        },
        {
            "_id": ObjectId(),
            "email": "maint@skymind.ai",
            "hashed_password": DEMO_PASSWORD,
            "full_name": "Hans Mueller",
            "role": "maintenance_engineer",
            "avatar_url": None,
            "is_active": True,
            "preferences": {"theme": "light", "language": "en", "notifications": True},
            "created_at": NOW - timedelta(days=200),
            "updated_at": NOW,
        },
        {
            "_id": ObjectId(),
            "email": "support@skymind.ai",
            "hashed_password": DEMO_PASSWORD,
            "full_name": "Sarah Chen",
            "role": "customer_support",
            "avatar_url": None,
            "is_active": True,
            "preferences": {"theme": "light", "language": "en", "notifications": True},
            "created_at": NOW - timedelta(days=180),
            "updated_at": NOW,
        },
        {
            "_id": ObjectId(),
            "email": "passenger@skymind.ai",
            "hashed_password": DEMO_PASSWORD,
            "full_name": "James Wilson",
            "role": "passenger",
            "avatar_url": None,
            "is_active": True,
            "preferences": {"theme": "light", "language": "en", "notifications": False},
            "created_at": NOW - timedelta(days=90),
            "updated_at": NOW,
        },
    ]
    return users


def generate_aircraft(count: int = 35) -> list[dict[str, Any]]:
    """Generate realistic Qatar Airways aircraft fleet."""
    aircraft: list[dict[str, Any]] = []
    reg_counter = 0

    for i in range(count):
        ac_type = random.choice(AIRCRAFT_TYPES)
        prefix = "A7"
        # Qatar Airways registration pattern: A7-ALA, A7-ALB, ...
        suffix_letters = ["AL", "AP", "BA", "BE", "BH", "AN", "AE", "BF", "BC", "AG"]
        suffix_group = suffix_letters[i % len(suffix_letters)]
        suffix_char = chr(65 + (i // len(suffix_letters)))
        registration = f"{prefix}-{suffix_group}{suffix_char}"

        flight_hours = random.randint(1000, 15000)
        cycles = flight_hours // random.randint(2, 5)
        last_maint = NOW - timedelta(days=random.randint(1, 90))

        aircraft.append({
            "_id": ObjectId(),
            "registration": registration,
            "type": ac_type["type"],
            "capacity": ac_type["capacity"],
            "range_nm": ac_type["range_nm"],
            "airline": "Qatar Airways",
            "status": random.choice(["active", "active", "active", "maintenance", "active"]),
            "flight_hours": flight_hours,
            "cycles": cycles,
            "year_manufactured": random.randint(2014, 2024),
            "last_maintenance": last_maint,
            "next_maintenance_due": last_maint + timedelta(days=random.randint(30, 180)),
            "maintenance_history": [
                {
                    "date": last_maint - timedelta(days=random.randint(30, 365)),
                    "type": random.choice(MAINTENANCE_TYPES),
                    "description": random.choice(MAINTENANCE_DESCRIPTIONS),
                }
                for _ in range(random.randint(1, 5))
            ],
            "created_at": NOW - timedelta(days=random.randint(100, 500)),
            "updated_at": NOW,
        })
        reg_counter += 1

    return aircraft


def generate_flights(aircraft_ids: list[ObjectId], count: int = 55) -> list[dict[str, Any]]:
    """Generate 50+ flights spread across today and the next few days."""
    flights: list[dict[str, Any]] = []

    for i in range(count):
        route_idx = i % len(ALL_ROUTES)
        route = ALL_ROUTES[route_idx]
        fn_idx = i % len(ALL_FLIGHT_NUMBERS)
        flight_number = ALL_FLIGHT_NUMBERS[fn_idx]

        # Spread departures across today ± 3 days
        day_offset = random.randint(-2, 3)
        hour = random.randint(0, 23)
        minute = random.choice([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55])
        dep_scheduled = NOW.replace(hour=hour, minute=minute, second=0, microsecond=0) + timedelta(days=day_offset)

        # Flight duration based on route (rough approximation)
        duration_hours = random.uniform(1.5, 16)
        arr_scheduled = dep_scheduled + timedelta(hours=duration_hours)

        # Status — weighted random
        status = random.choices(STATUSES, weights=STATUS_WEIGHTS, k=1)[0]

        delay_minutes = 0
        delay_reason = None
        dep_actual = None
        arr_actual = None

        if status == "delayed":
            delay_minutes = random.choice([15, 25, 30, 45, 60, 90, 120, 180])
            delay_reason = random.choice(DELAY_REASONS)
            dep_actual = dep_scheduled + timedelta(minutes=delay_minutes)
            arr_actual = arr_scheduled + timedelta(minutes=delay_minutes)
        elif status == "landed":
            small_var = random.randint(-10, 15)
            dep_actual = dep_scheduled + timedelta(minutes=max(0, small_var))
            arr_actual = arr_scheduled + timedelta(minutes=small_var)
            if small_var > 10:
                delay_minutes = small_var
                delay_reason = random.choice(DELAY_REASONS)
        elif status == "departed" or status == "in_flight":
            dep_actual = dep_scheduled + timedelta(minutes=random.randint(0, 10))
        elif status == "cancelled":
            delay_reason = random.choice(["Severe weather conditions", "Technical fault", "Crew unavailable", "Low demand"])

        aircraft_id = random.choice(aircraft_ids)
        capacity = random.choice([150, 254, 283, 358, 517])
        passengers_count = random.randint(int(capacity * 0.6), capacity) if status != "cancelled" else 0

        # Fuel consumption estimate (kg)
        fuel_consumption = round(duration_hours * random.uniform(2500, 4500), 0)

        flights.append({
            "_id": ObjectId(),
            "flight_number": flight_number,
            "airline": "Qatar Airways",
            "aircraft_id": aircraft_id,
            "departure": {
                "airport_code": route["dep"],
                "airport_name": route["dep_name"],
                "gate": random.choice(GATES_DOH) if route["dep"] == "DOH" else f"{random.choice('ABCDEFG')}{random.randint(1, 30)}",
                "terminal": random.choice(TERMINALS),
                "scheduled": dep_scheduled,
                "actual": dep_actual,
            },
            "arrival": {
                "airport_code": route["arr"],
                "airport_name": route["arr_name"],
                "gate": f"{random.choice('ABCDEFG')}{random.randint(1, 30)}" if route["arr"] == "DOH" else f"{random.choice('ABCDEFG')}{random.randint(1, 40)}",
                "terminal": random.choice(TERMINALS),
                "scheduled": arr_scheduled,
                "actual": arr_actual,
            },
            "status": status,
            "delay_minutes": delay_minutes,
            "delay_reason": delay_reason,
            "passengers_count": passengers_count,
            "capacity": capacity,
            "fuel_consumption": fuel_consumption,
            "created_at": dep_scheduled - timedelta(days=random.randint(7, 60)),
            "updated_at": NOW,
        })

    return flights


def generate_passengers(count: int = 220) -> list[dict[str, Any]]:
    """Generate diverse passengers with loyalty programs and travel stats."""
    passengers: list[dict[str, Any]] = []

    for _ in range(count):
        tier = random.choices(LOYALTY_TIERS, weights=LOYALTY_WEIGHTS, k=1)[0]
        miles = {
            "Bronze": random.randint(1000, 24999),
            "Silver": random.randint(25000, 49999),
            "Gold": random.randint(50000, 99999),
            "Platinum": random.randint(100000, 500000),
        }[tier]

        nationality = random.choice([
            "Qatari", "Indian", "British", "American", "Filipino",
            "Egyptian", "Pakistani", "Bangladeshi", "German", "French",
            "Japanese", "Korean", "Chinese", "Australian", "Brazilian",
            "Turkish", "Indonesian", "Malaysian", "Thai", "Emirati",
        ])

        passengers.append({
            "_id": ObjectId(),
            "first_name": fake.first_name(),
            "last_name": fake.last_name(),
            "email": fake.unique.email(),
            "phone": fake.phone_number(),
            "passport_number": fake.bothify("??#######").upper(),
            "nationality": nationality,
            "date_of_birth": datetime.combine(fake.date_of_birth(minimum_age=18, maximum_age=80), datetime.min.time()),
            "gender": random.choice(["male", "female"]),
            "loyalty_tier": tier,
            "loyalty_miles": miles,
            "loyalty_id": f"QR{fake.bothify('########')}",
            "total_flights": random.randint(1, 150),
            "total_spend": round(random.uniform(500, 150000), 2),
            "preferred_class": random.choices(CABIN_CLASSES, weights=CABIN_WEIGHTS, k=1)[0],
            "special_requirements": random.choice([
                None, None, None, None,  # most have none
                "Wheelchair assistance",
                "Vegetarian meal",
                "Halal meal",
                "Kosher meal",
                "Infant bassinet",
                "Unaccompanied minor",
            ]),
            "created_at": NOW - timedelta(days=random.randint(30, 730)),
            "updated_at": NOW,
        })

    return passengers


def generate_crew(count: int = 110) -> list[dict[str, Any]]:
    """Generate pilots and cabin crew with certifications and duty hours."""
    crew: list[dict[str, Any]] = []
    used_ids: set[str] = set()

    # ~30 pilots, ~80 cabin crew
    pilot_count = min(count // 3, 35)

    for i in range(count):
        is_pilot = i < pilot_count
        position = random.choice(CREW_POSITIONS_PILOT if is_pilot else CREW_POSITIONS_CABIN)

        if is_pilot:
            certifications = random.sample(
                ["A350 Type Rating", "A380 Type Rating", "B777 Type Rating",
                 "B787 Type Rating", "A320 Type Rating", "ATPL", "Instrument Rating"],
                k=random.randint(2, 4),
            )
        else:
            certifications = random.sample(
                ["First Aid", "CRM", "Safety Equipment", "Dangerous Goods",
                 "Service Excellence", "Wine Sommelier", "Fire Fighting"],
                k=random.randint(2, 4),
            )

        total_hours = random.randint(500, 18000) if is_pilot else random.randint(200, 8000)

        while True:
            emp_id = f"QR{'P' if is_pilot else 'C'}{fake.bothify('####')}"
            if emp_id not in used_ids:
                used_ids.add(emp_id)
                break

        crew.append({
            "_id": ObjectId(),
            "employee_id": emp_id,
            "first_name": fake.first_name(),
            "last_name": fake.last_name(),
            "email": fake.unique.email(),
            "role": "pilot" if is_pilot else "cabin_crew",
            "position": position,
            "nationality": random.choice([
                "Qatari", "British", "Indian", "Australian", "Filipino",
                "Malaysian", "French", "German", "American", "Japanese",
                "South Korean", "Thai", "Egyptian", "Jordanian", "Turkish",
            ]),
            "base": "DOH",
            "certifications": certifications,
            "total_flight_hours": total_hours,
            "duty_hours_this_month": random.randint(20, 100),
            "max_duty_hours": 100 if is_pilot else 120,
            "status": random.choice(["available", "available", "on_duty", "off_duty", "on_leave"]),
            "seniority_years": random.randint(1, 25),
            "languages": random.sample(
                ["English", "Arabic", "Hindi", "French", "German",
                 "Japanese", "Korean", "Tagalog", "Malay", "Thai", "Mandarin"],
                k=random.randint(2, 4),
            ),
            "created_at": NOW - timedelta(days=random.randint(100, 2000)),
            "updated_at": NOW,
        })

    return crew


def generate_bookings(
    passenger_ids: list[ObjectId],
    flight_ids: list[ObjectId],
    flight_docs: list[dict[str, Any]],
    count: int = 320,
) -> list[dict[str, Any]]:
    """Generate bookings linked to passengers and flights."""
    bookings: list[dict[str, Any]] = []

    # Price ranges by cabin class
    price_ranges = {
        "economy": (250, 1800),
        "business": (2500, 8500),
        "first": (6000, 18000),
    }

    for i in range(count):
        cabin = random.choices(CABIN_CLASSES, weights=CABIN_WEIGHTS, k=1)[0]
        price_min, price_max = price_ranges[cabin]
        base_price = round(random.uniform(price_min, price_max), 2)
        taxes = round(base_price * random.uniform(0.08, 0.18), 2)
        total = round(base_price + taxes, 2)

        flight = random.choice(flight_docs)
        booking_date = NOW - timedelta(days=random.randint(1, 60))

        bookings.append({
            "_id": ObjectId(),
            "booking_reference": f"QR{fake.bothify('??????').upper()}",
            "passenger_id": random.choice(passenger_ids),
            "flight_id": flight["_id"],
            "flight_number": flight["flight_number"],
            "cabin_class": cabin,
            "seat_number": f"{random.randint(1, 60)}{random.choice('ABCDEFGHJK')}",
            "base_price": base_price,
            "taxes": taxes,
            "total_price": total,
            "currency": "QAR",
            "status": random.choices(
                ["confirmed", "confirmed", "confirmed", "checked_in", "boarded", "completed", "cancelled"],
                weights=[30, 15, 10, 15, 10, 15, 5],
                k=1,
            )[0],
            "payment_method": random.choice(["credit_card", "debit_card", "bank_transfer", "miles_redemption"]),
            "booking_date": booking_date,
            "check_in_date": booking_date + timedelta(days=random.randint(0, 30)) if random.random() > 0.3 else None,
            "special_requests": random.choice([
                None, None, None,
                "Window seat preferred",
                "Extra legroom",
                "Vegetarian meal",
                "Wheelchair assistance at gate",
                "Infant bassinet",
            ]),
            "created_at": booking_date,
            "updated_at": NOW,
        })

    return bookings


def generate_baggage(
    booking_docs: list[dict[str, Any]],
    count: int = 250,
) -> list[dict[str, Any]]:
    """Generate baggage records linked to bookings."""
    baggage: list[dict[str, Any]] = []

    for i in range(count):
        booking = random.choice(booking_docs)
        status = random.choices(BAGGAGE_STATUSES, weights=BAGGAGE_WEIGHTS, k=1)[0]

        baggage.append({
            "_id": ObjectId(),
            "tag_number": f"QR{fake.bothify('######').upper()}",
            "booking_id": booking["_id"],
            "passenger_id": booking["passenger_id"],
            "flight_id": booking["flight_id"],
            "weight_kg": round(random.uniform(5, 32), 1),
            "baggage_type": random.choice(["checked", "checked", "checked", "carry_on", "special"]),
            "status": status,
            "last_scan_location": random.choice([
                "Check-in counter", "Security screening", "Sorting area",
                "Loading bay", "Aircraft hold", "Arrival carousel",
                "Transfer belt", "Lost & Found",
            ]),
            "last_scan_time": NOW - timedelta(hours=random.randint(0, 48)),
            "created_at": NOW - timedelta(days=random.randint(0, 7)),
            "updated_at": NOW,
        })

    return baggage


def generate_weather() -> list[dict[str, Any]]:
    """Generate current weather data for major airports."""
    weather_records: list[dict[str, Any]] = []

    for ap in WEATHER_AIRPORTS:
        temp = ap["base_temp"] + random.uniform(-ap["temp_var"], ap["temp_var"])
        condition = random.choice(WEATHER_CONDITIONS)
        wind = random.uniform(2, 45)
        visibility = random.uniform(1, 15)

        # Humidity based on location
        if ap["code"] in ("DOH", "DXB", "SIN", "KUL", "BKK"):
            humidity = random.randint(55, 95)
        elif ap["code"] in ("LHR", "CDG", "FRA"):
            humidity = random.randint(40, 80)
        else:
            humidity = random.randint(30, 70)

        weather_records.append({
            "_id": ObjectId(),
            "airport_code": ap["code"],
            "airport_name": ap["name"],
            "condition": condition,
            "temperature": round(temp, 1),
            "feels_like": round(temp + random.uniform(-3, 5), 1),
            "humidity": humidity,
            "wind_speed": round(wind, 1),
            "wind_direction": random.choice(["N", "NE", "E", "SE", "S", "SW", "W", "NW"]),
            "visibility": round(visibility, 1),
            "pressure": round(random.uniform(1005, 1025), 1),
            "cloud_cover": random.randint(0, 100),
            "uv_index": random.randint(1, 11),
            "recorded_at": NOW - timedelta(minutes=random.randint(0, 60)),
            "forecast_next_6h": random.choice(WEATHER_CONDITIONS),
            "created_at": NOW,
            "updated_at": NOW,
        })

    return weather_records


def generate_feedback(
    passenger_ids: list[ObjectId],
    flight_ids: list[ObjectId],
    count: int = 120,
) -> list[dict[str, Any]]:
    """Generate mixed customer feedback with ratings and review text."""
    feedback: list[dict[str, Any]] = []

    for _ in range(count):
        sentiment_roll = random.random()
        if sentiment_roll < 0.55:
            rating = random.randint(4, 5)
            review = random.choice(POSITIVE_REVIEWS)
            sentiment = "positive"
        elif sentiment_roll < 0.80:
            rating = 3
            review = random.choice(NEUTRAL_REVIEWS)
            sentiment = "neutral"
        else:
            rating = random.randint(1, 2)
            review = random.choice(NEGATIVE_REVIEWS)
            sentiment = "negative"

        feedback.append({
            "_id": ObjectId(),
            "passenger_id": random.choice(passenger_ids),
            "flight_id": random.choice(flight_ids),
            "rating": rating,
            "review": review,
            "topic": random.choice(FEEDBACK_TOPICS),
            "sentiment": sentiment,
            "cabin_class": random.choices(CABIN_CLASSES, weights=CABIN_WEIGHTS, k=1)[0],
            "would_recommend": rating >= 3,
            "submitted_at": NOW - timedelta(days=random.randint(0, 90)),
            "created_at": NOW - timedelta(days=random.randint(0, 90)),
            "updated_at": NOW,
        })

    return feedback


def generate_maintenance(
    aircraft_ids: list[ObjectId],
    count: int = 60,
) -> list[dict[str, Any]]:
    """Generate maintenance records linked to aircraft."""
    records: list[dict[str, Any]] = []

    for _ in range(count):
        maint_type = random.choice(MAINTENANCE_TYPES)
        priority = random.choice(MAINTENANCE_PRIORITIES)
        status = random.choices(
            MAINTENANCE_STATUSES,
            weights=[20, 25, 45, 10],
            k=1,
        )[0]

        started = NOW - timedelta(days=random.randint(0, 60))
        completed = started + timedelta(hours=random.randint(2, 72)) if status == "completed" else None

        records.append({
            "_id": ObjectId(),
            "aircraft_id": random.choice(aircraft_ids),
            "work_order": f"WO-{fake.bothify('####-####')}",
            "type": maint_type,
            "priority": priority,
            "status": status,
            "description": random.choice(MAINTENANCE_DESCRIPTIONS),
            "assigned_engineer": fake.name(),
            "started_at": started,
            "completed_at": completed,
            "estimated_hours": random.randint(2, 48),
            "actual_hours": random.randint(2, 52) if status == "completed" else None,
            "parts_replaced": random.sample(
                [
                    "Brake assembly", "Tire", "Oil filter", "Hydraulic pump",
                    "Actuator", "Seal kit", "Light bulb", "Sensor",
                    "Gasket", "Bearing", "Relay", "Wiring harness",
                ],
                k=random.randint(0, 3),
            ),
            "cost": round(random.uniform(500, 150000), 2) if status == "completed" else None,
            "notes": random.choice([
                None,
                "Routine check completed without issues.",
                "Part on backorder — follow up required.",
                "Found additional wear on adjacent component.",
                "Completed ahead of schedule.",
                "Deferred to next C-check.",
            ]),
            "created_at": started,
            "updated_at": NOW,
        })

    return records


def generate_predictions(flight_docs: list[dict[str, Any]], count: int = 40) -> list[dict[str, Any]]:
    """Generate AI-style prediction records for flights."""
    predictions: list[dict[str, Any]] = []

    for i in range(min(count, len(flight_docs))):
        flight = flight_docs[i]
        delay_prob = round(random.uniform(0.05, 0.85), 2)
        predicted_delay = random.randint(0, 120) if delay_prob > 0.4 else 0

        predictions.append({
            "_id": ObjectId(),
            "flight_id": flight["_id"],
            "flight_number": flight["flight_number"],
            "prediction_type": "delay",
            "delay_probability": delay_prob,
            "predicted_delay_minutes": predicted_delay,
            "confidence": round(random.uniform(0.6, 0.98), 2),
            "factors": random.sample(
                [
                    "Historical delay patterns",
                    "Weather conditions at departure",
                    "Weather conditions at arrival",
                    "Air traffic density",
                    "Aircraft maintenance schedule",
                    "Crew duty hours",
                    "Passenger load factor",
                    "Airport congestion index",
                    "Time of day pattern",
                    "Day of week pattern",
                ],
                k=random.randint(2, 5),
            ),
            "model_version": "v2.4.1",
            "generated_at": NOW - timedelta(hours=random.randint(0, 12)),
            "created_at": NOW,
            "updated_at": NOW,
        })

    return predictions


def generate_alerts(flight_docs: list[dict[str, Any]], count: int = 30) -> list[dict[str, Any]]:
    """Generate operational alert records."""
    alerts: list[dict[str, Any]] = []

    alert_types = [
        ("delay_warning", "high", "Flight {fn} predicted delay > 30 min"),
        ("weather_alert", "medium", "Adverse weather reported at {arr}"),
        ("maintenance_due", "high", "Aircraft maintenance due within 48 hours"),
        ("capacity_warning", "low", "Flight {fn} below 60% capacity"),
        ("crew_alert", "medium", "Crew duty hours approaching limit for {fn}"),
        ("baggage_alert", "high", "Baggage system delay at {dep}"),
        ("security_notice", "low", "Enhanced security screening active at {dep}"),
        ("gate_change", "low", "Gate change for {fn}: {gate}"),
    ]

    for i in range(count):
        flight = random.choice(flight_docs)
        alert_template = random.choice(alert_types)

        message = alert_template[2].format(
            fn=flight["flight_number"],
            dep=flight["departure"]["airport_code"],
            arr=flight["arrival"]["airport_code"],
            gate=random.choice(GATES_DOH),
        )

        alerts.append({
            "_id": ObjectId(),
            "type": alert_template[0],
            "severity": alert_template[1],
            "message": message,
            "flight_id": flight["_id"],
            "flight_number": flight["flight_number"],
            "is_read": random.choice([True, True, False]),
            "is_resolved": random.choice([True, False, False]),
            "created_at": NOW - timedelta(hours=random.randint(0, 72)),
            "resolved_at": NOW - timedelta(hours=random.randint(0, 24)) if random.random() > 0.5 else None,
            "updated_at": NOW,
        })

    return alerts


def generate_audit_logs(user_ids: list[ObjectId], count: int = 50) -> list[dict[str, Any]]:
    """Generate audit log entries."""
    logs: list[dict[str, Any]] = []

    actions = [
        ("user.login", "User logged in"),
        ("user.logout", "User logged out"),
        ("flight.create", "Created a new flight"),
        ("flight.update", "Updated flight details"),
        ("flight.status_change", "Changed flight status"),
        ("booking.create", "New booking created"),
        ("booking.cancel", "Booking cancelled"),
        ("maintenance.create", "Maintenance work order created"),
        ("maintenance.complete", "Maintenance completed"),
        ("system.seed", "Database seeded with demo data"),
    ]

    for _ in range(count):
        action, description = random.choice(actions)
        logs.append({
            "_id": ObjectId(),
            "user_id": random.choice(user_ids),
            "action": action,
            "description": description,
            "ip_address": fake.ipv4(),
            "user_agent": fake.user_agent(),
            "metadata": {},
            "created_at": NOW - timedelta(hours=random.randint(0, 168)),
        })

    return logs


# ═══════════════════════════════════════════════════════════════════════════
# INDEX CREATION
# ═══════════════════════════════════════════════════════════════════════════

async def create_indexes(db: Any) -> None:
    """Create indexes on all collections for query performance."""
    print("  📇 Creating indexes…")

    # Users
    await db.users.create_index("email", unique=True)
    await db.users.create_index("role")

    # Flights
    await db.flights.create_index("flight_number")
    await db.flights.create_index("status")
    await db.flights.create_index("departure.airport_code")
    await db.flights.create_index("arrival.airport_code")
    await db.flights.create_index("departure.scheduled")
    await db.flights.create_index([("departure.airport_code", 1), ("departure.scheduled", -1)])

    # Passengers
    await db.passengers.create_index("email", unique=True)
    await db.passengers.create_index("passport_number")
    await db.passengers.create_index("loyalty_tier")

    # Crew
    await db.crew.create_index("employee_id", unique=True)
    await db.crew.create_index("role")
    await db.crew.create_index("status")

    # Bookings
    await db.bookings.create_index("booking_reference", unique=True)
    await db.bookings.create_index("passenger_id")
    await db.bookings.create_index("flight_id")
    await db.bookings.create_index("booking_date")

    # Baggage
    await db.baggage.create_index("tag_number", unique=True)
    await db.baggage.create_index("booking_id")
    await db.baggage.create_index("status")

    # Weather
    await db.weather.create_index("airport_code", unique=True)

    # Feedback
    await db.feedback.create_index("flight_id")
    await db.feedback.create_index("passenger_id")
    await db.feedback.create_index("rating")

    # Maintenance
    await db.maintenance.create_index("aircraft_id")
    await db.maintenance.create_index("status")
    await db.maintenance.create_index("work_order", unique=True)

    # Predictions
    await db.predictions.create_index("flight_id")

    # Alerts
    await db.alerts.create_index("type")
    await db.alerts.create_index("is_resolved")
    await db.alerts.create_index("created_at")

    # Audit logs
    await db.audit_logs.create_index("user_id")
    await db.audit_logs.create_index("action")
    await db.audit_logs.create_index("created_at")

    print("  ✅ Indexes created")


# ═══════════════════════════════════════════════════════════════════════════
# MAIN SEEDER
# ═══════════════════════════════════════════════════════════════════════════

async def seed() -> None:
    """Run the full database seed process."""
    print("\n" + "=" * 60)
    print("  🛫  SkyMind AI — Database Seeder")
    print("=" * 60)
    print(f"\n  Target: {settings.MONGODB_DB_NAME}")
    print(f"  URI:    {settings.MONGODB_URI[:40]}…\n")

    # Confirmation
    confirm = input("  ⚠️  This will DROP all existing collections. Continue? [y/N]: ").strip().lower()
    if confirm not in ("y", "yes"):
        print("  ❌ Seeding cancelled.")
        return

    # Connect
    print("\n  🔌 Connecting to MongoDB…")
    client = AsyncMongoClient(settings.MONGODB_URI)
    await client.admin.command("ping")
    db = client[settings.MONGODB_DB_NAME]
    print("  ✅ Connected\n")

    # Drop existing collections
    collections = [
        "users", "flights", "passengers", "crew", "aircraft",
        "bookings", "baggage", "maintenance", "weather", "feedback",
        "predictions", "alerts", "audit_logs",
    ]
    print("  🗑️  Dropping existing collections…")
    for coll in collections:
        await db.drop_collection(coll)
    print("  ✅ Collections dropped\n")

    # ── Generate data ────────────────────────────────────────────────
    print("  🏗️  Generating data…\n")

    # Users
    users = generate_users()
    user_ids = [u["_id"] for u in users]

    # Aircraft
    aircraft = generate_aircraft(35)
    aircraft_ids = [a["_id"] for a in aircraft]

    # Flights
    flights = generate_flights(aircraft_ids, 55)
    flight_ids = [f["_id"] for f in flights]

    # Passengers
    passengers = generate_passengers(220)
    passenger_ids = [p["_id"] for p in passengers]

    # Crew
    crew = generate_crew(110)

    # Bookings
    bookings = generate_bookings(passenger_ids, flight_ids, flights, 320)

    # Baggage
    baggage = generate_baggage(bookings, 250)

    # Weather
    weather = generate_weather()

    # Feedback
    feedback = generate_feedback(passenger_ids, flight_ids, 120)

    # Maintenance
    maintenance = generate_maintenance(aircraft_ids, 60)

    # Predictions
    predictions = generate_predictions(flights, 40)

    # Alerts
    alerts = generate_alerts(flights, 30)

    # Audit logs
    audit_logs = generate_audit_logs(user_ids, 50)

    # ── Insert into database ─────────────────────────────────────────
    print("  💾 Inserting data into MongoDB…\n")

    insert_tasks = [
        ("users", users),
        ("aircraft", aircraft),
        ("flights", flights),
        ("passengers", passengers),
        ("crew", crew),
        ("bookings", bookings),
        ("baggage", baggage),
        ("weather", weather),
        ("feedback", feedback),
        ("maintenance", maintenance),
        ("predictions", predictions),
        ("alerts", alerts),
        ("audit_logs", audit_logs),
    ]

    for coll_name, docs in insert_tasks:
        await db[coll_name].insert_many(docs)
        print(f"    ✅ {coll_name:<15} → {len(docs):>4} documents")

    # ── Create indexes ───────────────────────────────────────────────
    print()
    await create_indexes(db)

    # ── Summary ──────────────────────────────────────────────────────
    total = sum(len(docs) for _, docs in insert_tasks)
    print("\n" + "=" * 60)
    print(f"  🎉 Seeding complete! {total:,} documents inserted.")
    print("=" * 60)
    print("\n  Demo accounts (all passwords: demo123):")
    print("  ─────────────────────────────────────────")
    for u in users:
        print(f"    {u['role']:<25} → {u['email']}")
    print()

    # Cleanup
    client.close()


# ── CLI entrypoint ───────────────────────────────────────────────────────
if __name__ == "__main__":
    asyncio.run(seed())
