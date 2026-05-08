sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], (Controller, JSONModel, MessageToast, MessageBox) => {
    "use strict";

    return Controller.extend("zc4.sd.dflow.zc4sddflow.controller.DocumentFlow", {

        onInit() {
            const oFlowModel = new JSONModel({
                lanes: [
                    {
                        laneId: "QT",
                        text: "Quotation",
                        position: 0,
                        iconSrc: "sap-icon://request"
                    },
                    {
                        laneId: "SO",
                        text: "Sales Order",
                        position: 1,
                        iconSrc: "sap-icon://sales-order"
                    },
                    {
                        laneId: "DL",
                        text: "Delivery",
                        position: 2,
                        iconSrc: "sap-icon://shipping-status"
                    }
                ],
                nodes: []
            });

            this.getView().setModel(oFlowModel, "flow");
            this.getView().setModel(new JSONModel({}), "selected");
        },

        onSearch() {
            const sDocNo = this.byId("docNoInput").getValue().trim();

            if (!sDocNo) {
                MessageToast.show("문서번호를 입력하세요.");
                return;
            }

            this._readDocumentFlow(sDocNo);
        },

        _readDocumentFlow(sDocNo) {
            const oModel = this.getOwnerComponent().getModel();

            const sEscapedDocNo = sDocNo.replace(/'/g, "''");
            const sPath = `/DocumentFlow(p_docno='${sEscapedDocNo}')/Set`;

            oModel.bindList(sPath).requestContexts()
                .then((aContexts) => {
                    const aRows = aContexts.map((oContext) => oContext.getObject());

                    if (!aRows.length) {
                        this.getView().getModel("flow").setProperty("/nodes", []);
                        this.getView().getModel("selected").setData({});
                        MessageToast.show("조회된 문서 흐름이 없습니다.");
                        return;
                    }

                    const aNodes = this._convertToProcessFlowNodes(aRows);

                    this.getView().getModel("flow").setProperty("/nodes", aNodes);
                    this.getView().getModel("selected").setData({});
                    this.byId("processFlow").updateModel();
                })
                .catch((oError) => {
                    console.error(oError);
                    MessageBox.error("Document Flow 조회 중 오류가 발생했습니다.");
                });
        },

        _convertToProcessFlowNodes(aRows) {
            return aRows.map((row) => {
                return {
                    nodeId: row.NodeId,
                    laneId: row.LaneId,
                    title: row.Title,
                    titleAbbreviation: row.TitleAbbreviation,
                    state: row.NodeState || "Neutral",
                    stateText: row.StateText,
                    texts: [
                        row.DocNo,
                        this._formatAmount(row.Amount, row.Currency)
                    ],
                    children: aRows
                        .filter((child) => child.ParentNodeId === row.NodeId)
                        .map((child) => child.NodeId),

                    // 노드 클릭 시 상세 표시용 원본 데이터
                    Title: row.Title,
                    DocType: row.DocType,
                    DocNo: row.DocNo,
                    Kunnr: row.Kunnr,
                    CustomerName: row.CustomerName,
                    Amount: row.Amount,
                    Currency: row.Currency,
                    StateText: row.StateText,
                    Gbstk: row.Gbstk,
                    ApprSt: row.ApprSt,
                    Kostk: row.Kostk,
                    Pkstk: row.Pkstk,
                    Wbstk: row.Wbstk
                };
            });
        },

        _formatAmount(vAmount, sCurrency) {
            if (vAmount === null || vAmount === undefined) {
                return "";
            }

            return `${vAmount} ${sCurrency || ""}`;
        },

        onNodePressed(oEvent) {
            const sNodeId = oEvent.getParameter("nodeId");
            const aNodes = this.getView().getModel("flow").getProperty("/nodes");

            const oSelectedNode = aNodes.find((node) => node.nodeId === sNodeId);

            if (oSelectedNode) {
                this.getView().getModel("selected").setData(oSelectedNode);
            }
        }
    });
});