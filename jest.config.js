module.exports = {
  projects: [
    {
      // Node environment for server, middleware, and utility tests
      displayName: "server",
      preset: "ts-jest",
      testEnvironment: "node",
      testMatch: [
        "<rootDir>/src/lib/**/*.test.ts",
        "<rootDir>/src/*.test.ts",
        "<rootDir>/src/__tests__/**/*.test.ts",
      ],
      globals: {
        "ts-jest": {
          tsconfig: "<rootDir>/tsconfig.json",
        },
      },
    },
    {
      // jsdom environment for React component tests
      displayName: "client",
      preset: "ts-jest",
      testEnvironment: "jsdom",
      testMatch: [
        "<rootDir>/src/components/**/*.test.tsx",
        "<rootDir>/src/pages/**/*.test.tsx",
      ],
      setupFilesAfterFramework: ["<rootDir>/jest.setup.ts"],
      globals: {
        "ts-jest": {
          tsconfig: "<rootDir>/tsconfig.json",
        },
      },
    },
  ],
};
