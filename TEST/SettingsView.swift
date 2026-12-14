import SwiftUI

struct SettingsView: View {
    @AppStorage("regularSeriesUnitPrice") private var unitPrice: Int = 7000
    @State private var unitPriceText: String = "7000"
    @State private var showResetAlert = false
    @State private var showUnitPriceError = false
    @ObservedObject var viewModel: BearbrickViewModel = BearbrickViewModel()

    var body: some View {
        NavigationView {
            Form {
                Section {
                    HStack {
                        Text("단가(원)")
                        Spacer()
                        TextField("단가 입력", text: $unitPriceText)
                            .keyboardType(.numberPad)
                            .multilineTextAlignment(.trailing)
                            .frame(width: 100)
                            .onChange(of: unitPriceText) { newValue in
                                let filtered = newValue.filter { $0.isNumber }
                                if let value = Int(filtered), value > 0 {
                                    unitPrice = value
                                    unitPriceText = filtered
                                } else if filtered.isEmpty {
                                    unitPriceText = ""
                                } else {
                                    showUnitPriceError = true
                                }
                            }
                    }
                    if showUnitPriceError {
                        Text("숫자만 입력하세요").foregroundColor(.red).font(.caption)
                    }
                } header: {
                    Text("정규시리즈 단가 지정")
                }
                Section {
                    Button(action: { RegularSeriesDataService.shared.resetSeriesData() }) {
                        HStack {
                            Image(systemName: "arrow.triangle.2.circlepath").foregroundColor(.mint)
                            Text("정규 시리즈 데이터 업데이트").foregroundColor(.mint)
                        }
                    }
                    Button(action: { viewModel.fetchRegularSeriesDataFromRemote() }) {
                        HStack {
                            Image(systemName: "arrow.down.circle").foregroundColor(.blue)
                            Text("새로운 시리즈 확인").foregroundColor(.blue)
                        }
                    }
                    Button(action: { showResetAlert = true }) {
                        HStack {
                            Image(systemName: "trash").foregroundColor(.mint)
                            Text("모든 데이터 초기화").foregroundColor(.mint)
                        }
                    }
                    .alert(isPresented: $showResetAlert) {
                        Alert(
                            title: Text("정말 모든 데이터를 초기화하시겠습니까?"),
                            message: Text("이 작업은 되돌릴 수 없으며, 모든 수집품/위시리스트/정규시리즈 데이터가 삭제됩니다."),
                            primaryButton: .destructive(Text("초기화")) {
                                BearbrickViewModel().resetAllData()
                            },
                            secondaryButton: .cancel(Text("취소"))
                        )
                    }
                } header: {
                    Text("데이터 관리")
                }
                Section {
                    HStack {
                        Text("버전")
                        Spacer()
                        Text(Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.0")
                            .foregroundColor(.gray)
                    }
                    HStack {
                        Text("개발자")
                        Spacer()
                        Text("곰브릭").foregroundColor(.gray)
                    }
                    HStack {
                        Text("이메일")
                        Spacer()
                        Text("help@gombrick.com").foregroundColor(.gray)
                    }
                } header: {
                    Text("앱 정보")
                }
            }
            .navigationTitle("설정")
        }
        .onAppear {
            unitPriceText = String(unitPrice)
        }
    }
}

struct SettingsView_Previews: PreviewProvider {
    static var previews: some View {
        SettingsView()
    }
} 