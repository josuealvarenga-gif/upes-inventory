<?php

return [

    'default' => env('FILESYSTEM_DISK', 'local'),

    'disks' => [

        'local' => [
            'driver' => 'local',
            'root' => storage_path('app/private'),
            'serve' => true,
            'throw' => false,
        ],

        'public' => [
            'driver' => 'local',
            'root' => storage_path('app/public'),
            // Relative (no host) on purpose: an absolute APP_URL-based URL only
            // resolves for browsers hitting that exact host. This app is reached
            // from multiple hosts (localhost, LAN IP, etc.) that all share the
            // same nginx origin as the frontend, so a host-relative URL lets the
            // browser resolve it against whatever origin it's already on.
            'url' => '/storage',
            'visibility' => 'public',
            'throw' => false,
        ],

    ],

    'links' => [
        public_path('storage') => storage_path('app/public'),
    ],

];
