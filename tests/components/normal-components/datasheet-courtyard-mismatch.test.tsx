import { expect, test } from "bun:test"
import { getTestFixture } from "tests/fixtures/get-test-fixture"

test("a courtyard smaller than the datasheet reference emits a warning", async () => {
  const requestedUrls: string[] = []
  const platformFetch: typeof fetch = Object.assign(
    async (url: string | URL | Request) => {
      requestedUrls.push(String(url))
      return Response.json({
        datasheet: {
          datasheet_id: "fdb3360f-22b8-4615-97b9-b7d743cad029",
          chip_name: "SMAJ16A",
          footprinter_string: "sma_cathodepin1_anodepin2",
          datasheet_pdf_urls: [
            "https://atta.szlcsc.com/upload/public/pdf/source/20201023/C908195_37902766E86D5E1EA357B63C628FE5CE.pdf",
          ],
          pin_attributes: null,
        },
      })
    },
    { preconnect: () => {} },
  )
  const { circuit } = getTestFixture({ platform: { platformFetch } })
  circuit.add(
    <board width={14} height={10} routingDisabled>
      <diode
        name="D1"
        manufacturerPartNumber="SMAJ16A"
        footprint={
          <footprint>
            <smtpad
              portHints={["1"]}
              pcbX={-2}
              width={2.5}
              height={1.8}
              shape="rect"
            />
            <smtpad
              portHints={["2"]}
              pcbX={2}
              width={2.5}
              height={1.8}
              shape="rect"
            />
            <courtyardrect width={6.5} height={1.8} />
          </footprint>
        }
      />
      <pcbnoterect
        width={7}
        height={3.5}
        color="#38bdf8"
        strokeWidth={0.06}
        isStrokeDashed
      />
      <pcbnotetext
        pcbY={3}
        text="Datasheet reference (blue dashed): 7.0 x 3.5 mm"
        fontSize={0.4}
        color="#38bdf8"
      />
      <pcbnotetext
        pcbY={-3}
        text="Courtyard (magenta): 6.5 x 1.8 mm - WARNING"
        fontSize={0.4}
      />
    </board>,
  )
  await circuit.renderUntilSettled()
  const warnings = circuit.db.supplier_footprint_mismatch_warning.list()
  expect(warnings).toHaveLength(1)
  expect(warnings[0].message).toContain("12.80 mm² uncovered")
  expect(requestedUrls).toEqual([
    "https://api.tscircuit.com/datasheets/get?chip_name=smaj16a",
  ])
  await expect(circuit).toMatchPcbSnapshot(import.meta.path, {
    showCourtyards: true,
    showPinNumbers: true,
  })
})
