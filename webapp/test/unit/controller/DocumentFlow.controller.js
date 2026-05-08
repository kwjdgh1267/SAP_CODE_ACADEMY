/*global QUnit*/

sap.ui.define([
	"zc4/sd/dflow/zc4sddflow/controller/DocumentFlow.controller"
], function (Controller) {
	"use strict";

	QUnit.module("DocumentFlow Controller");

	QUnit.test("I should test the DocumentFlow controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
