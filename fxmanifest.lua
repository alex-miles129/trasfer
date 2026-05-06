-- Resource Metadata
fx_version 'cerulean'
game 'gta5'
lua54 'yes'

author 'd3f4ult0x'
description 'KarmaReBorn • Chat system'
version '0.0.1'


use_experimental_fxv2_oal 'yes'

ui_page 'nui/dist/index.html'

files {
  'nui/dist/**/*'
}

client_scripts {
  'modules/**/*_cl.lua'
}

server_scripts {
  'modules/**/*_sv.lua'
}

shared_scripts {
  '@ox_lib/init.lua',
  'modules/utils/util_sh.lua'
}
