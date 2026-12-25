<?php

use Inertia\Testing\AssertableInertia as Assert;

test('guests can open the workspace studio demo without logging in', function () {
    $this->get('/explore/workspace')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('explore/workspace'));
});
