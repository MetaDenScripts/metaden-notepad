fx_version 'cerulean'
use_experimental_fxv2_oal 'yes'
lua54 'yes'
game 'gta5'

author 'MetaDen Scripts | Ianarosh'
description 'Note taking application for fd laptop'
version '0.0.1'

dependencies {
    'ox_lib',
}


files {
    'web/*',
}

ui_page 'web/index.html'

shared_scripts {
    '@ox_lib/init.lua',
    'config.lua',
    'shared/*.lua'
}

client_scripts {
    'client/*.lua',
}

server_scripts {
    '@oxmysql/lib/MySQL.lua',
    'server/*.lua',
}

escrow_ignore {
    '**',
}