require("codecompanion").setup({
  mcp = {
    servers = {
      sstim = {
        cmd = { "npx", "--yes", "@sstim/mcp@0.3.3" },
      },
    },
    opts = {
      default_servers = { "sstim" },
    },
  },
})
