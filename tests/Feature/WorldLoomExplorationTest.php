<?php

use Inertia\Testing\AssertableInertia as Assert;

test('guests can open the World Loom exploration', function () {
    $this->get(route('explore.world-loom'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('explore/world-loom'));
});
