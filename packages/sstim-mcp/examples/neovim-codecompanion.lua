require("codecompanion").setup({
  mcp = {
    servers = {
      sstim = {
        cmd = { "npx", "--yes", "@sstim/mcp@0.4.0" },
      },
    },
    opts = {
      default_servers = { "sstim" },
    },
  },
})
