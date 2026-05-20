module.exports = {
    testEnvironment: "node",
  
    transform: {
      "^.+\\.tsx?$": [
        "ts-jest",
        {
          useESM: true,
          tsconfig: {
            module: "ESNext",
            moduleResolution: "NodeNext",
            esModuleInterop: true,
            allowSyntheticDefaultImports: true,
            ignoreDeprecations: "6.0",
          },
        },
      ],
    },
  
    extensionsToTreatAsEsm: [".ts"],
  
    moduleNameMapper: {
      "^(.*/queues/reminder\\.queue)\\.js$":
        "<rootDir>/src/__tests__/mocks/reminder.queue.mock.ts",
      "^(\\.{1,2}/.*)\\.js$": "$1",
    },
  
    setupFiles: ["<rootDir>/jest.setup.cjs"],
  
    testMatch: ["**/__tests__/**/*.test.ts"],
  
    collectCoverage: true,
    collectCoverageFrom: [
      "src/modules/reminders/**/*.ts",
      "!src/modules/reminders/*.routes.ts",
    ],
  };