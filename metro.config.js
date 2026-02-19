const { getDefaultConfig } = require("expo/metro-config");
const config = getDefaultConfig(__dirname);

// Better Auth uses subpath exports like "better-auth/react".
// Keep package exports resolution explicitly enabled for Metro.
config.resolver.unstable_enablePackageExports = true;
const betterAuthReactEntry = require.resolve("better-auth/react");

const defaultResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "better-auth/react") {
    return {
      type: "sourceFile",
      filePath: betterAuthReactEntry,
    };
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
