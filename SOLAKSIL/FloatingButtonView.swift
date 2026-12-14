//
//  FloatingButtonView.swift
//  SOLAKSIL
//
//  Created by 60157225 on 10/27/25.
//

import SwiftUI

struct FloatingButtonView: View {
    @StateObject private var viewModel = AutoSolverViewModel()
    @State private var position = CGPoint(x: UIScreen.main.bounds.width - 80, y: UIScreen.main.bounds.height - 150)
    @State private var isDragging = false

    var body: some View {
        ZStack {
            // 메인 플로팅 버튼
            VStack(spacing: 0) {
                Button(action: {
                    if !viewModel.isAnalyzing {
                        viewModel.startSolving()
                    }
                }) {
                    ZStack {
                        Circle()
                            .fill(
                                LinearGradient(
                                    gradient: Gradient(colors: [.blue, .purple]),
                                    startPoint: .topLeading,
                                    endPoint: .bottomTrailing
                                )
                            )
                            .frame(width: 60, height: 60)
                            .shadow(color: .black.opacity(0.3), radius: 5, x: 0, y: 3)

                        if viewModel.isAnalyzing {
                            ProgressView()
                                .progressViewStyle(CircularProgressViewStyle(tint: .white))
                        } else {
                            Image(systemName: "brain.head.profile")
                                .font(.system(size: 28))
                                .foregroundColor(.white)
                        }
                    }
                }
                .disabled(viewModel.isAnalyzing)

                // 상태 메시지
                if !viewModel.statusMessage.isEmpty && viewModel.statusMessage != "시작 버튼을 눌러주세요" {
                    Text(viewModel.statusMessage)
                        .font(.caption)
                        .padding(.horizontal, 12)
                        .padding(.vertical, 6)
                        .background(Color.black.opacity(0.7))
                        .foregroundColor(.white)
                        .cornerRadius(8)
                        .frame(maxWidth: 200)
                        .multilineTextAlignment(.center)
                        .padding(.top, 8)
                }
            }
            .position(position)
            .gesture(
                DragGesture()
                    .onChanged { value in
                        isDragging = true
                        position = value.location
                    }
                    .onEnded { _ in
                        isDragging = false
                        // 화면 경계에 스냅
                        snapToEdge()
                    }
            )

            // 디버그: 감지된 카드 위치 표시 (개발용)
            if let _ = viewModel.capturedImage {
                ForEach(Array(viewModel.matchedPairs.enumerated()), id: \.offset) { index, pair in
                    Path { path in
                        path.move(to: pair.0)
                        path.addLine(to: pair.1)
                    }
                    .stroke(Color.green, lineWidth: 2)
                }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .allowsHitTesting(true)
    }

    private func snapToEdge() {
        let screenWidth = UIScreen.main.bounds.width
        let screenHeight = UIScreen.main.bounds.height

        // 가장 가까운 가장자리로 이동
        if position.x < screenWidth / 2 {
            position.x = 50
        } else {
            position.x = screenWidth - 50
        }

        // Y 위치는 화면 안쪽으로 제한
        position.y = max(80, min(screenHeight - 80, position.y))
    }
}

#Preview {
    FloatingButtonView()
}
