# Electra Charging Station API

## Overview

- This system is created to imitate an electric vehicle charging infrastructure. It manages a vehicle charging station and its configured resources to distribute power across chargers and active charging sessions.
- This is a TypeScript Node.js project that leverages the following technologies:
    - Express (Node.js framework)
    - Prisma Postgres database
    - Drizzle ORM (for database management)
- The system allows you to easily test custom inputs (see section "Example Usage")

## High-Level Architecture

### Energy Management Algorithm
- The system's algorithm is designed to allocate power fairly and efficiently across the charging station, taking into account its constraints. Whenever power has to be reallocated (when a charging session starts, ends, or receives a power update), the system will redistribute the available power across chargers (taking into account the constraints). Then, after each individual charger's allocated power is calculated, the system distributes it across the active sessions for that charger. 
- #### Energy Distribution Across Multiple Chargers:
  - Given the system constraints (grid capacity, charger max capacity), I assign each charger a multiplier value based on its relative max capacity. This way, the power should be distributed among the chargers based on their assigned "weight". In other words, if charger A has a max capacity of 75 kW, and charger B has a max capacity of 25 kW, charger A will be allocated 75% of the total grid capacity.
- #### Energy Distribution Within a Charger:
  - Given the charger's power constraints and the demands of different charging sessions (vehicle max power), the allocated power for each charging session is calculated dynamically. Given an individual charger's total _current_ capacity, we calculate the *weight* (mutiplier) of each charging session, based on the vehicle's power capacity. For example, if we have one charger with a 300 kW capacity, and two charging sessions: session A has a maximum power capacity of 300, and session B has a maximum power capacity of 200. This would result in the following distribution:
    - Session A uses 60% of the available power (180 kW)
    - Session B uses 40% of the available power (120 kW)
- Notes about the algorithm:
    - Advantages:
        - Dynamically allocates power to _only active connectors_ within a charger. The algorithm takes into account the power demand (and capacity) of the vehicle, and assigns each session a weight.
        - Quicker processing during power reallocation across different chargers, because they are assigned a constant weight (multiplier), based on their maximum capacity (during configuration).
    - Disadvantages:
        - The algorithm does not dynamically calculate how much power should be allocated to each charger, which is pre-determined by the charger's max capacity. The fairest allocation would take into account the charger's active sessions and recalculate the multiplier. However, I decided that recalculating each charger's multiplier (top down) upon every system update would be inefficient.

### Main Components
- **API Layer**: (routes/controllers) Exposes API endpoints that handle events at the charging station. The event types are divided into three categories:
    - **Station** General station configuration and status reporting events.
    - **Charging Session** Creation, ending, and power updates of active charging events.
    - **Command** Executes a sequence of charging events (API calls) from an input file
- **Service Layer**: (business logic and services)
  - `stationService.ts`
  - `chargingSessionService.ts`
  - `commandService.ts`
- **Data Layer**: (database access)
  - `databaseService.ts` This layer is used entirely for database access and operations.

## Getting Started

### Prerequisites
- `node`
- `npm`
- `nodemon`
- Required node modules:
    ```
        ├── @types/express@5.0.6
        ├── @types/node@25.5.0
        ├── @types/pg@8.20.0
        ├── drizzle-kit@0.31.10
        ├── drizzle-orm@0.45.1
        ├── express@5.2.1
        ├── jest@30.3.0
        ├── pg@8.20.0
        ├── prettier@3.8.1
        ├── ts-node@10.9.2
        └── typescript@5.9.3
    ```

### Installation
- Clone the repository `git clone https://github.com/alexyavni/electra.git`
- Install `npm`
- Install node: 
- Install nodemon: `npm install nodemon --save-dev`
- Install dependencies (see modules above) `npm install`

### Running the Application

- Build Server: `npm run build`
- Start Server: `npm run dev`

## API Endpoints
**API Layer**: (routes/controllers)
- **Station**
    - `GET /station` returns the current status of the charging station (configuration, chargers, and active sessions)
    - `DELETE /station`
- **Charging Session**
    - `GET /sessions` returns all active sessions
    - `POST /sessions` creates a new charging session
    - `GET /sessions/:id` returns a specific charging session by id
    - `DELETE /session/:id` ends a specific charging session by id
    - `DELETE /sessions` ends all active charging sessions
    - `POST /sessions/:id/power-update` notifies the system of a power consumption change for a specific session
- **Command**
    - `POST /execute` Executes a sequence of events (API calls) read from an input file

## Example Usage

### TLDR: Steps for Running Tests:
1. Locate/add the test .json file you want to use (see examples in `src/samples`)
2. In one terminal window, run the server `npm run dev`
3. In another terminal window, call the `POST /execute` endpoint. Example (for Mac):
``` curl -X POST "http://localhost:3000/api/execute" -H "Content-Type: application/json" -d '{"path": "src/samples/test.json"}' ```
4. See the generated output file in the same directory as the test file (e.g. `src/samples/test_output.json`)

### Other Notes
- Sample input files can be found in the `src/samples` folder. The input JSON files should contain the list of API calls (charging events) to be executed IN ORDER.
- The JSON input file structure should be like this:
```
  [
    {
      "method": "POST",
      "url": "http://localhost:3000/api/station",
      "headers": {"Content-Type": "application/json"
      "body": {
        "id": "station1",
        "gridCapacity": 400,
        "chargers": [
           { "id": "CP001", "maxPower": 300, "numConnectors": 2 }
        ]
      }
    },
    {
      "method": "POST",
      "url": "http://localhost:3000/api/sessions",
      "headers": {...}
      "body": {...}
    }
  ]
```

- You can run the following command in the command line to execute the input file:
    - MacOS / Linux:
        - `curl -X POST "http://localhost:3000/api/execute" -H "Content-Type: application/json" -d '{"path": "src/samples/test.json"}'`
