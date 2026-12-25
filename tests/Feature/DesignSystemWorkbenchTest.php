<?php

use Inertia\Testing\AssertableInertia as Assert;

test('guests can visit the v3 design system workbench', function () {
    $this->get(route('explore.design-system'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('explore/design-system'));
});
